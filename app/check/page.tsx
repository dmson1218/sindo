"use client";

import { getStepCXR } from "@/constants/cxr";
import { getStepDAD } from "@/constants/dad";
import { getStepHAN } from "@/constants/han";
import { getStepPQC } from "@/constants/pqc";
import { getStepSGN } from "@/constants/sgn";
import { useCheck } from "@/hooks/useCheck";
import { ProductMode, Region, Section } from "@/types/check";
import { copyCarStep, initialProgress } from "@/utils/carCopy";
import { copyImageToClipboard, copyToClipboard } from "@/utils/clipboard";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export default function CheckPage() {
    const [region, setRegion] = useState<Region>("나트랑");
    const [productMode, setProductMode] = useState<ProductMode>("입국");
    const [isVip, setIsVip] = useState(false);
    const [rawInput, setRawInput] = useState("");
    const [fastSecurity, setFastSecurity] = useState(false);
    const securityOption = region === "다낭" && productMode === "출국";
    const vipOption = productMode === "입국" && ["호치민", "하노이", "다낭"].includes(region);
    const checked = securityOption ? fastSecurity : isVip;
    const [progress, setProgress] = useState(initialProgress);
    const step = progress.next;
    const copying = progress.pending !== null;
    const [showTopButton, setShowTopButton] = useState(false);

    const { result, loading, analyze } = useCheck(region, productMode);

    useEffect(() => {
        const handleShowButton = () => {
            if (window.scrollY > 300) {
                setShowTopButton(true);
            } else {
                setShowTopButton(false);
            }
        };

        window.addEventListener("scroll", handleShowButton);
        return () => {
            window.removeEventListener("scroll", handleShowButton);
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const regions: Region[] = ["나트랑", "호치민", "다낭", "하노이", "푸꾸옥"];

    const sections: Section[] = useMemo(() => {
        if (!result) return [];

        switch (region) {
            case "나트랑":
                return getStepCXR(productMode, region, result);
            case "다낭":
                return getStepDAD(productMode, region, result, isVip, fastSecurity);
            case "푸꾸옥":
                return getStepPQC(productMode, region, result);
            case "하노이":
                return getStepHAN(productMode, region, result, isVip);
            case "호치민":
                return getStepSGN(productMode, region, result, isVip);
            default:
                return [];
        }
    }, [result, productMode, region, isVip, fastSecurity]);

    const handleAnalyze = async () => {
        setFastSecurity(false);
        setProgress(initialProgress);
        await analyze(rawInput);
    };

    const copyForSheet = async () => {
        if (!result) return;

        if (result.birthWarning) {
            alert(result.birthWarning);
            return;
        }

        let rows;
        if (productMode === "입국") {
            rows = result.passengers.map((p, idx) => {
                const isFirst = idx === 0;
                return [
                    isFirst ? result.fullDate : "",
                    isFirst ? (isVip ? region + " VIP 1번" : region) : "",
                    isFirst ? result.flightNum : "",
                    isFirst ? result.arrivalTime : "",
                    isFirst ? result.bookerName : "",
                    p.name,
                    p.birth,
                ].join("\t");
            });
        } else {
            rows = result.passengers.map((p) => {
                return [
                    p.name,
                    p.birth,
                    result.fullDate,
                    result.flightNum,
                    result.arrivalTime,
                ].join("\t");
            });
        }

        const success = await copyToClipboard(rows.join("\n"));
        if (success) {
            alert(`${productMode} 시트 양식으로 복사되었습니다.`);
        } else {
            alert("복사 실패");
        }
    };

    const handleAction = async (index: number) => {
        if (copying) return;
        const item = sections[index];
        const write = item.type === "image" ? copyImageToClipboard : copyToClipboard;
        const success = await copyCarStep(progress, index, () => write(item.content), setProgress);
        if (!success) alert("복사 실패");
    };

    const getThemeColor = () => {
        switch (productMode) {
            case "입국":
                return "blue";
            case "출국":
                return "purple";
            default:
                return "blue";
        }
    };

    const theme = getThemeColor();

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-6 font-sans text-slate-900">
            <div className="max-w-7xl mx-auto space-y-8">
                <header className="flex flex-col lg:flex-row justify-between items-center border-b border-gray-200 pb-6 gap-4">
                    <Link href="/" className="group transition-transform active:scale-95">
                        <h1
                            className={`text-3xl font-black tracking-tight transition-colors duration-300 ${
                                theme === "blue"
                                    ? "text-blue-600 group-hover:text-blue-700"
                                    : theme === "purple"
                                      ? "text-purple-600 group-hover:text-purple-700"
                                      : theme === "emerald"
                                        ? "text-emerald-600 group-hover:text-emerald-700"
                                        : "text-amber-600 group-hover:text-amber-700"
                            }`}
                        >
                            SINDO SMART CHECK
                        </h1>
                    </Link>
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex text-sm bg-gray-200 p-1 rounded-xl">
                            {regions.map((r) => (
                                <button
                                    key={r}
                                    disabled={copying}
                                    onClick={() => {
                                        setRegion(r);
                                        setIsVip(false);
                                        setFastSecurity(false);
                                        setProgress(initialProgress);
                                    }}
                                    className={`px-4 py-1.5 rounded-xl font-bold transition-all ${
                                        region === r
                                            ? theme === "blue"
                                                ? "bg-blue-600 text-white shadow-md"
                                                : theme === "purple"
                                                  ? "bg-purple-600 text-white shadow-md"
                                                  : theme === "emerald"
                                                    ? "bg-emerald-600 text-white shadow-md"
                                                    : "bg-amber-600 text-white shadow-md"
                                            : "text-gray-500 hover:text-gray-700"
                                    }`}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex text-sm bg-gray-200 p-1 rounded-xl">
                        <button
                            disabled={copying}
                            onClick={() => {
                                setProductMode("입국");
                                setIsVip(false);
                                setFastSecurity(false);
                                setProgress(initialProgress);
                            }}
                            className={`px-4 py-1.5 rounded-xl font-bold transition-all ${productMode === "입국" ? "bg-blue-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"}`}
                        >
                            입국
                        </button>
                        <button
                            disabled={copying}
                            onClick={() => {
                                setProductMode("출국");
                                setIsVip(false);
                                setFastSecurity(false);
                                setProgress(initialProgress);
                            }}
                            className={`px-4 py-1.5 rounded-xl font-bold transition-all ${productMode === "출국" ? "bg-purple-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"}`}
                        >
                            출국
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-fit">
                        <textarea
                            className={`w-full h-64 lg:h-[450px] p-5 bg-gray-50 border-none rounded-2xl text-[14px] leading-relaxed focus:ring-2 transition-all resize-none mb-4 ${
                                theme === "blue"
                                    ? "focus:ring-blue-500"
                                    : theme === "purple"
                                      ? "focus:ring-purple-500"
                                      : theme === "emerald"
                                        ? "focus:ring-emerald-500"
                                        : "focus:ring-amber-500"
                            }`}
                            placeholder="고객 메시지를 붙여넣으세요."
                            value={rawInput}
                            onChange={(e) => setRawInput(e.target.value)}
                        />
                        <button
                            onClick={handleAnalyze}
                            disabled={loading || copying}
                            className={`w-full h-16 text-white rounded-2xl font-bold text-lg transition-all shadow-lg ${
                                theme === "blue"
                                    ? "bg-blue-600 hover:bg-blue-700 shadow-blue-100"
                                    : theme === "purple"
                                      ? "bg-purple-600 hover:bg-purple-700 shadow-purple-100"
                                      : theme === "emerald"
                                        ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100"
                                        : "bg-amber-600 hover:bg-amber-700 shadow-amber-100"
                            }`}
                        >
                            {loading ? "데이터 분석 중..." : "입력하기"}
                        </button>
                    </div>

                    <div className="lg:col-span-8">
                        {loading ? (
                            <div className="h-[586px] space-y-6 animate-pulse">
                                <div className="h-80 bg-gray-200 rounded-3xl" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="h-61 bg-gray-200 rounded-3xl" />
                                    <div className="h-61 bg-gray-200 rounded-3xl" />
                                </div>
                            </div>
                        ) : !result ? (
                            <div className="h-[586px] bg-white rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400">
                                <p className="text-lg font-medium tracking-tight">
                                    {region} {productMode} 분석 대기 중
                                </p>
                                <p className="text-sm text-gray-300">
                                    왼쪽창에 메시지를 입력해주세요.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6 animate-in fade-in duration-500">
                                <div
                                    className={`p-8 rounded-3xl text-white shadow-xl ${
                                        theme === "blue"
                                            ? "bg-blue-600 shadow-blue-100"
                                            : theme === "purple"
                                              ? "bg-purple-600 shadow-purple-100"
                                              : theme === "emerald"
                                                ? "bg-emerald-600 shadow-emerald-100"
                                                : "bg-amber-600 shadow-amber-100"
                                    }`}
                                >
                                    <div className="min-h-10 flex flex-wrap gap-2 justify-between items-center mb-6">
                                        <p className="pl-1 text-2xl font-bold">
                                            {region} {productMode}{" "}
                                            {productMode === "입국" || productMode === "출국"
                                                ? "패스트트랙"
                                                : "차량"}
                                        </p>
                                        {(securityOption || vipOption) && (
                                                <label className="group flex items-center gap-3 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl cursor-pointer transition-all active:scale-95 shadow-lg backdrop-blur-sm">
                                                    <div className="relative flex items-center justify-center">
                                                        <input
                                                            type="checkbox"
                                                            disabled={copying}
                                                            checked={checked}
                                                            onChange={(e) => {
                                                                if (securityOption) setFastSecurity(e.target.checked);
                                                                else setIsVip(e.target.checked);
                                                                setProgress(initialProgress);
                                                            }}
                                                            className="peer appearance-none w-6 h-6 border-2 border-white/30 rounded-lg bg-transparent checked:bg-yellow-400 checked:border-yellow-400 transition-all cursor-pointer"
                                                        />
                                                        <svg
                                                            className="absolute w-4 h-4 text-slate-900 font-bold opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="4"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        >
                                                            <polyline points="20 6 9 17 4 12"></polyline>
                                                        </svg>
                                                    </div>
                                                    <span
                                                        className={`text-lg font-black tracking-tight transition-colors ${checked ? "text-yellow-400" : "text-white"}`}
                                                    >
                                                        {securityOption ? "빠른 보안검색 포함" : "VIP"}
                                                    </span>
                                                </label>
                                            )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white/10 p-6 rounded-2xl border border-white/10 mb-4">
                                        <div className="md:col-span-4">
                                            <p className="text-xs opacity-70 mb-1">
                                                {productMode === "입국" ? "도착일" : "미팅 시간"}
                                            </p>
                                            <p className="text-2xl font-black">
                                                {productMode === "입국"
                                                    ? result.arrivalDate
                                                    : `${result.meetingDate}, ${result.meetingTime}`}
                                            </p>
                                        </div>
                                        <div className="md:col-span-4">
                                            <p className="text-xs opacity-70 mb-1">
                                                항공편명 / 시간
                                            </p>
                                            {productMode === "입국" ? (
                                                <p className="text-2xl font-black">
                                                    {result.flightNum}, {result.arrivalTime}
                                                </p>
                                            ) : (
                                                <>
                                                    <p className="text-2xl font-black">
                                                        {result.flightNum}
                                                    </p>
                                                    <p className="text-2xl font-black">
                                                        {result.arrivalDate}, {result.arrivalTime}
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                        <div className="md:col-span-4">
                                            <p className="text-xs opacity-70 mb-1">이용인원</p>
                                            <p className="text-2xl font-black break-keep">
                                                {result.passengerDisplay}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="bg-white/10 rounded-xl p-4 border border-white/10">
                                        <p className="text-[10px] font-black opacity-50 uppercase tracking-widest mb-3">
                                            Passenger List
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                            {result.passengers.map((p, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex justify-between items-center bg-white/10 px-4 py-2 rounded-lg text-sm border border-white/5"
                                                >
                                                    <span className="font-bold opacity-60 w-4">
                                                        {idx + 1}
                                                    </span>
                                                    <span className="flex-1 font-mono tracking-tight">
                                                        {p.name}
                                                    </span>
                                                    <span className="font-mono text-blue-200">
                                                        {p.birth}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-6">
                                        {(result.flightWarning || result.birthWarning || result.isMidnight) && (
                                            <div className="bg-red-50 p-8 rounded-3xl border border-red-100">
                                                <h3 className="font-black text-red-600 mb-6 uppercase tracking-widest text-xs flex items-center gap-2">
                                                    <span className="w-1.5 h-4 bg-red-500 rounded-full animate-pulse"></span>{" "}
                                                    Warnings
                                                </h3>
                                                <div className="space-y-3">
                                                    {result.flightWarning && (
                                                        <div className="p-5 bg-white rounded-2xl shadow-sm border border-red-200">
                                                            <p className="font-bold text-red-600 text-sm flex items-center gap-2">
                                                                ⚠️ 항공 정보 확인
                                                            </p>
                                                            <p className="text-[12px] text-red-500 mt-1">
                                                                {result.flightWarning}
                                                            </p>
                                                        </div>
                                                    )}
                                                    {result.birthWarning && (
                                                        <div className="p-5 bg-white rounded-2xl shadow-sm border border-red-200">
                                                            <p className="font-bold text-red-600 text-sm">⚠️ 생년월일 확인</p>
                                                            <p className="text-[12px] text-red-500 mt-1">
                                                                {result.birthWarning}
                                                            </p>
                                                        </div>
                                                    )}
                                                    {result.isMidnight && (
                                                        <div className="p-5 bg-white rounded-2xl shadow-sm border border-amber-200">
                                                            <p className="font-bold text-amber-600 text-sm flex items-center gap-2">
                                                                📢 자정 전후 스케줄
                                                            </p>
                                                            <p className="text-[12px] text-amber-600 mt-1 leading-relaxed">
                                                                날짜가{" "}
                                                                <span className="underline font-bold">
                                                                    베트남 현지 시간
                                                                </span>{" "}
                                                                기준인지 반드시 재확인하세요.
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                                            <h3 className="font-black text-gray-400 mb-6 uppercase tracking-widest text-xs flex items-center gap-2 text-slate-900">
                                                <span className="w-1.5 h-4 bg-gray-200 rounded-full"></span>{" "}
                                                Checklist
                                            </h3>
                                            <div className="space-y-4">
                                                <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                                    <p className="font-bold text-gray-900 text-[14px]">
                                                        ✅ 네이버 구매 내역 확인
                                                    </p>
                                                    <p className="text-[13px] text-gray-500 mt-1">
                                                        입금자명과 수량을 최종 대조하세요.
                                                    </p>
                                                </div>
                                                <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                                    <p className="font-bold text-gray-900 text-[14px]">
                                                        ✅ 실 사용자 소통 채널 확보
                                                    </p>
                                                    <p className="text-[13px] text-gray-500 mt-1">
                                                        카카오톡 오픈채팅방 입장을 확인하세요.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                                        <h3 className="font-black text-gray-900 flex items-center gap-2 mb-2 uppercase text-xs tracking-widest">
                                            <span
                                                className={`w-1.5 h-4 rounded-full ${
                                                    theme === "blue"
                                                        ? "bg-blue-500"
                                                        : theme === "purple"
                                                          ? "bg-purple-500"
                                                          : theme === "emerald"
                                                            ? "bg-emerald-500"
                                                            : "bg-amber-500"
                                                }`}
                                            ></span>{" "}
                                            Relay Action
                                        </h3>
                                        <div className="grid grid-cols-1 gap-2.5">
                                            {sections.map((section, idx) => (
                                                <div key={idx} className="relative">
                                                    <button
                                                        disabled={copying}
                                                        aria-busy={progress.pending === idx}
                                                        onClick={() => handleAction(idx)}
                                                        className={`w-full p-4 rounded-2xl border-2 transition-all flex justify-between items-center ${
                                                            step === idx
                                                                ? theme === "blue"
                                                                    ? "border-blue-500 bg-blue-50 ring-4 ring-blue-50"
                                                                    : theme === "purple"
                                                                      ? "border-purple-500 bg-purple-50 ring-4 ring-purple-50"
                                                                      : theme === "emerald"
                                                                        ? "border-emerald-500 bg-emerald-50 ring-4 ring-emerald-50"
                                                                        : "border-amber-500 bg-amber-50 ring-4 ring-amber-50"
                                                                : "border-gray-50 bg-white"
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className="text-left">
                                                                <p
                                                                    className={`text-[10px] font-black ${
                                                                        step === idx
                                                                            ? theme === "blue"
                                                                                ? "text-blue-600"
                                                                                : theme === "purple"
                                                                                  ? "text-purple-600"
                                                                                  : theme ===
                                                                                      "emerald"
                                                                                    ? "text-emerald-600"
                                                                                    : "text-amber-600"
                                                                            : "text-gray-300 uppercase"
                                                                    }`}
                                                                >
                                                                    STEP 0{idx + 1}
                                                                </p>
                                                                <p
                                                                    className={`font-bold ${
                                                                        step === idx
                                                                            ? theme === "blue"
                                                                                ? "text-blue-900"
                                                                                : theme === "purple"
                                                                                  ? "text-purple-900"
                                                                                  : theme ===
                                                                                      "emerald"
                                                                                    ? "text-emerald-900"
                                                                                    : "text-amber-900"
                                                                            : "text-gray-600"
                                                                    }`}
                                                                >
                                                                    {section.title}
                                                                </p>
                                                            </div>
                                                            {section.type === "image" && (
                                                                <Image
                                                                    src={section.content}
                                                                    width={48}
                                                                    height={48}
                                                                    className="w-10 h-10 rounded-lg object-cover border border-gray-200"
                                                                    alt={section.title}
                                                                    unoptimized
                                                                />
                                                            )}
                                                        </div>
                                                        <div
                                                            className={`${progress.pending === idx ? "px-2 whitespace-nowrap" : "w-8"} h-8 rounded-full flex items-center justify-center font-bold text-xs ${progress.completed.has(idx) ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"}`}
                                                        >
                                                            {progress.pending === idx ? "복사 중" : progress.completed.has(idx) ? "✓" : idx + 1}
                                                        </div>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <button
                                            disabled={copying}
                                            onClick={copyForSheet}
                                            className={`w-full py-5 text-white rounded-2xl font-black text-lg shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98] ${
                                                theme === "blue"
                                                    ? "bg-blue-500 hover:bg-blue-600 shadow-blue-100"
                                                    : theme === "purple"
                                                      ? "bg-purple-500 hover:bg-purple-600 shadow-purple-100"
                                                      : theme === "emerald"
                                                        ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-100"
                                                        : "bg-amber-500 hover:bg-amber-600 shadow-amber-100"
                                            }`}
                                        >
                                            구글 시트 입력
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <button
                onClick={scrollToTop}
                className={`fixed bottom-8 right-8 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center text-white transition-all duration-300 transform z-50 
                    ${showTopButton ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0 pointer-events-none"}
                    ${
                        theme === "blue"
                            ? "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                            : theme === "purple"
                              ? "bg-purple-600 hover:bg-purple-700 shadow-purple-200"
                              : theme === "emerald"
                                ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200"
                                : "bg-amber-600 hover:bg-amber-700 shadow-amber-200"
                    }`}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={3}
                    stroke="currentColor"
                    className="w-6 h-6"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 15.75l7.5-7.5 7.5 7.5"
                    />
                </svg>
            </button>
        </div>
    );
}
