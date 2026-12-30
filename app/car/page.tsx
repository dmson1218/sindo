"use client";

import { analysisError } from "@/utils/analysisError";
import { getStepCXR } from "@/constants/car/cxr";
import { getStepDAD } from "@/constants/car/dad";
import { getStepHAN } from "@/constants/car/han";
import { getStepPQC } from "@/constants/car/pqc";
import { getStepSGN } from "@/constants/car/sgn";
import { getStepHND, getStepNRT, type NaritaWing } from "@/constants/car/tokyo";
import { getStepKIX } from "@/constants/car/kix";
import { getStepTPE } from "@/constants/car/tpe";
import { copyCarStep, initialProgress } from "@/utils/carCopy";
import { copyImageToClipboard, copyToClipboard } from "@/utils/clipboard";
import { useJsApiLoader } from "@react-google-maps/api";
import { findCarPlace } from "@/utils/carPlace";
import { resolveCarPlace, parseCarResult, formatCarRow, type CarResult, type CarTerminal } from "@/utils/car";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

function isJapanRegion(region: string) {
    return region === "간사이" || region === "나리타" || region === "하네다" || region === "도쿄";
}

const libraries: "places"[] = ["places"];
const mapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export default function TaipeiCarPage() {
    const { isLoaded, loadError } = useJsApiLoader({ googleMapsApiKey: mapsKey, libraries });
    const [rawInput, setRawInput] = useState("");
    const [result, setResult] = useState<CarResult | null>(null);
    const googlePlace = result?.place;
    const [region, setRegion] = useState("나트랑");
    const [loading, setLoading] = useState(false);
    const [showTopButton, setShowTopButton] = useState(false);
    const [carMode, setCarMode] = useState<"픽업" | "샌딩">("픽업");
    const [carType, setCarType] = useState("SUV"); // 차량 상태 추가
    const [terminal, setTerminal] = useState<CarTerminal>("1");
    const [wing, setWing] = useState<NaritaWing>("남쪽");
    const [picket, setPicket] = useState(false);

    const narita = region === "나리타";
    const haneda = region === "하네다";
    const tokyo = narita || haneda;
    const activeMenu = tokyo ? "도쿄" : region;
    const japan = isJapanRegion(region);
    const terminals: CarTerminal[] = narita ? ["1", "2", "3"] : haneda ? ["2", "3"] : ["1", "2"];
    const hasTerminal = japan || region === "대만";
    const vehicles = japan
        ? ["5인승", "7인승", "10인승"]
        : ["승용차", "SUV", region === "대만" ? "밴" : "승합차"];
    const regions = ["나트랑", "호치민", "다낭", "하노이", "푸꾸옥", "대만", "도쿄", "간사이"];

    useEffect(() => {
        const handleShowButton = () => {
            if (window.scrollY > 300) setShowTopButton(true);
            else setShowTopButton(false);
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

    const sections = useMemo(() => {
        if (!result) return [];

        switch (region) {
            case "나트랑":
                return getStepCXR(carMode, region, result, carType);
            case "호치민":
                return getStepSGN(carMode, region, result, carType);
            case "다낭":
                return getStepDAD(carMode, region, result, carType);
            case "하노이":
                return getStepHAN(carMode, region, result, carType);
            case "푸꾸옥":
                return getStepPQC(carMode, region, result, carType);
            case "나리타":
                return getStepNRT(carMode, result, carType, terminal, picket, wing);
            case "하네다":
                return terminal === "1" ? [] : getStepHND(carMode, result, carType, terminal, picket);
            case "간사이":
                return terminal === "3" ? [] : getStepKIX(carMode, result, carType, terminal, picket);
            case "대만":
                return terminal === "3" ? [] : getStepTPE(carMode, region, result, carType, terminal, picket);
            default:
                return [];
        }
    }, [result, carMode, region, carType, terminal, picket, wing]);

    // 이전 예약이나 터미널의 복사가 뒤늦게 끝나도 현재 목록에는 표시하지 않는다.
    const [copy, setCopy] = useState({ sections, progress: initialProgress });
    const progress = copy.sections === sections ? copy.progress : initialProgress;
    const step = progress.next;
    const copying = copy.progress.pending !== null;

    const handleAction = async (index: number) => {
        if (copying) return;
        const item = sections[index];
        const write = item.type === "image" ? copyImageToClipboard : copyToClipboard;
        const success = await copyCarStep(progress, index, () => write(item.content),
            progress => setCopy({ sections, progress }));
        if (!success) {
            alert(item.type === "image"
                ? "사진을 복사하지 못했습니다. 사진을 우클릭하거나 길게 눌러 복사해 주세요."
                : "복사 실패");
        }
    };

    const getThemeColor = () => {
        switch (carMode) {
            case "픽업":
                return "blue";
            case "샌딩":
                return "purple";
            default:
                return "blue";
        }
    };

    const theme = getThemeColor();

    function selectRegion(next: string) {
        if (next === activeMenu || next === region) return;
        const target = next === "도쿄" ? "나리타" : next;
        setPicket(false);
        if (japan || isJapanRegion(target)) {
            setResult(null);
            setTerminal(target === "하네다" ? "2" : "1");
            setWing("남쪽");
            if (!(tokyo && (target === "나리타" || target === "하네다"))) {
                setCarType(isJapanRegion(target) ? "7인승" : "SUV");
            }
        } else if (carType === "승합차" || carType === "밴") {
            setCarType(target === "대만" ? "밴" : "승합차");
        }
        setRegion(target);
    }

    const handleAnalyze = async () => {
        if (!rawInput.trim()) return;

        setLoading(true);
        if (tokyo) {
            setTerminal(haneda ? "2" : "1");
            setWing("남쪽");
        }
        setResult(null);
        setPicket(false);

        try {
            const res = await fetch("/api/car", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    message: rawInput,
                    mode: carMode,
                    airport: narita ? "NRT" : haneda ? "HND" : japan ? "KIX" : undefined,
                }),
            });

            if (!res.ok) {
                alert(analysisError(res.status) ?? "데이터 분석 중 오류가 발생했습니다.");
                return;
            }
            const booking = parseCarResult(await res.json());
            setResult(isLoaded && mapsKey ? await resolveCarPlace(booking, findCarPlace) : booking);
        } catch {
            alert("데이터 분석 중 오류가 발생했습니다.");
        } finally {
            setLoading(false);
        }
    };

    const copyForSheet = async () => {
        if (!result) return;

        const rows = formatCarRow(result, region, carMode, carType, terminal, picket);
        const success = await copyToClipboard(rows);
        if (success) {
            alert(region === "대만"
                ? "대만 배차표용으로 복사했습니다. 빈 행의 B열(날짜)에 붙여넣으세요."
                : "차량 시트 양식으로 복사되었습니다.");
        } else {
            alert("복사 실패");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-6 font-sans text-slate-900">
            <div className="max-w-7xl mx-auto space-y-8">
                <header className="flex flex-col lg:flex-row justify-between items-center border-b border-gray-200 pb-6 gap-4">
                    <Link href="/" className="group transition-transform active:scale-95">
                        <h1
                            className={`text-3xl font-black tracking-tight transition-colors duration-300 ${
                                theme === "blue"
                                    ? "text-blue-600 group-hover:text-blue-700"
                                    : "text-purple-600 group-hover:text-purple-700"
                            }`}
                        >
                            SINDO SMART CHECK
                        </h1>
                    </Link>
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="flex flex-wrap text-sm bg-gray-200 p-1 rounded-xl">
                            {regions.map((r) => (
                                <button
                                    key={r}
                                    disabled={loading && (japan || isJapanRegion(r))}
                                    aria-pressed={activeMenu === r}
                                    onClick={() => selectRegion(r)}
                                    className={`px-4 py-1.5 rounded-xl font-bold transition-all ${
                                        activeMenu === r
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
                        {tokyo && (
                            <div role="group" aria-label="도쿄 공항" className="flex text-sm bg-gray-200 p-1 rounded-xl">
                                {(["나리타", "하네다"] as const).map(airport => (
                                    <button
                                        key={airport}
                                        type="button"
                                        disabled={loading}
                                        aria-pressed={region === airport}
                                        onClick={() => selectRegion(airport)}
                                        className={`px-4 py-1.5 rounded-xl font-bold transition-all ${
                                            region === airport
                                                ? carMode === "픽업" ? "bg-blue-600 text-white shadow-md" : "bg-purple-600 text-white shadow-md"
                                                : "text-gray-500 hover:text-gray-700"
                                        }`}
                                    >
                                        {airport}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="flex text-sm bg-gray-200 p-1 rounded-xl">
                        <button
                            disabled={loading}
                            onClick={() => {
                                if (japan && carMode !== "픽업") setResult(null);
                                setCarMode("픽업");
                            }}
                            className={`px-4 py-1.5 rounded-xl font-bold transition-all ${
                                carMode === "픽업"
                                    ? "bg-blue-600 text-white shadow-md"
                                    : "text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            픽업
                        </button>

                        <button
                            disabled={loading}
                            onClick={() => {
                                setPicket(false);
                                if (japan && carMode !== "샌딩") setResult(null);
                                setCarMode("샌딩");
                            }}
                            className={`px-4 py-1.5 rounded-xl font-bold transition-all ${
                                carMode === "샌딩"
                                    ? "bg-purple-600 text-white shadow-md"
                                    : "text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            샌딩
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-fit">
                        <textarea
                            className={`w-full h-64 lg:h-[450px] p-5 bg-gray-50 border-none rounded-2xl text-[14px] leading-relaxed focus:ring-2 transition-all resize-none mb-4 ${
                                theme === "blue" ? "focus:ring-blue-500" : "focus:ring-purple-500"
                            }`}
                            placeholder="고객 메시지를 붙여넣으세요."
                            value={rawInput}
                            onChange={(e) => setRawInput(e.target.value)}
                        />

                        <button
                            onClick={handleAnalyze}
                            disabled={loading || (!!mapsKey && !isLoaded && !loadError)}
                            className={`w-full h-16 text-white disabled:bg-gray-300 rounded-2xl font-bold text-lg transition-all shadow-lg ${
                                theme === "blue"
                                    ? "bg-blue-600 hover:bg-blue-700 shadow-blue-100"
                                    : "bg-purple-600 hover:bg-purple-700 shadow-purple-100"
                            }`}
                        >
                            {loading ? "데이터 분석 중..." : "입력하기"}
                        </button>
                    </div>

                    <div className="lg:col-span-8">
                        {!result && !loading ? (
                            <div className="h-[586px] bg-white rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400">
                                <p className="text-lg font-medium tracking-tight">
                                    픽업/샌딩 분석 대기 중
                                </p>

                                <p className="text-sm text-gray-300">예약 메시지를 입력해주세요.</p>
                            </div>
                        ) : loading ? (
                            <div className="h-[586px] space-y-6 animate-pulse">
                                <div className="h-80 bg-gray-200 rounded-3xl" />
                                <div className="h-40 bg-gray-200 rounded-3xl" />
                            </div>
                        ) : (
                            <div className="space-y-6 animate-in fade-in duration-500">
                                <div
                                    className={`p-8 rounded-3xl text-white shadow-xl relative overflow-hidden ${
                                        theme === "blue"
                                            ? "bg-blue-600 shadow-blue-100"
                                            : "bg-purple-600 shadow-purple-100"
                                    }`}
                                >
                                    <div className="relative z-10">
                                        <div className="flex justify-between items-center mb-6">
                                            <p className="text-2xl font-bold">
                                                {region} 공항 {carMode === "픽업" ? "픽업" : "샌딩"}
                                            </p>
                                            {hasTerminal && carMode === "픽업" && (
                                                <button
                                                    type="button"
                                                    aria-label="피켓 구매"
                                                    aria-pressed={picket}
                                                    onClick={() => {
                                                        setPicket(!picket);
                                                    }}
                                                    className={`rounded-xl px-3 py-2 text-sm font-bold transition-all ${
                                                        picket
                                                            ? "bg-white text-blue-700 shadow-sm"
                                                            : "bg-white/20 text-white hover:bg-white/30"
                                                    }`}
                                                >
                                                    {picket ? "✓ 피켓 구매" : "피켓 미구매"}
                                                </button>
                                            )}
                                        </div>

                                        {result && (
                                            <div className="bg-white/10 p-6 rounded-2xl border border-white/10 mb-6 flex flex-col gap-6">
                                                <div className="grid grid-cols-1 md:grid-cols-6 gap-6 md:gap-0">
                                                    <div className="col-span-1 md:col-span-2">
                                                        <p className="text-xs opacity-70 mb-1 font-bold">
                                                            대표자명
                                                        </p>

                                                        <p className="text-2xl font-black">
                                                            {result.bookerName}
                                                        </p>
                                                    </div>
                                                    <div className="col-span-1 md:col-span-2">
                                                        <p className="text-xs opacity-70 mb-1 font-bold">
                                                            이용 인원
                                                        </p>

                                                        <p className="text-2xl font-black">
                                                            {result.passengerDisplay}
                                                        </p>
                                                    </div>
                                                    {/* 이곳에 차량 선택 기능이 추가되었습니다 */}
                                                    <div className="col-span-1 md:col-span-2">
                                                        <p className="text-xs opacity-70 mb-2 font-bold">
                                                            차량
                                                        </p>

                                                        <div className="flex gap-1 flex-wrap">
                                                            {vehicles.map((type) => (
                                                                <button
                                                                    key={type}
                                                                    onClick={() => {
                                                                        setCarType(type);
                                                                    }}
                                                                    className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                                                                        carType === type
                                                                            ? "bg-white text-slate-900 shadow-sm"
                                                                            : "bg-white/20 text-white hover:bg-white/30"
                                                                    }`}
                                                                >
                                                                    {type}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-6 gap-6 md:gap-0">
                                                    <div className="col-span-1 md:col-span-2">
                                                        <p className="text-xs opacity-70 mb-1 font-bold">
                                                            이용일
                                                        </p>

                                                        <p className="text-2xl font-black">
                                                            {result.arrivalDate}
                                                        </p>
                                                    </div>
                                                    <div className="col-span-1 md:col-span-2">
                                                        <p className="text-xs opacity-70 mb-1 font-bold">
                                                            항공편명 / 시간
                                                        </p>

                                                        <p className="text-2xl font-black">
                                                            {result.flightNum || "-"}, {result.arrivalTime}
                                                        </p>
                                                    </div>
                                                    {hasTerminal ? (
                                                        <div className="col-span-1 md:col-span-2">
                                                            <p className="text-xs opacity-70 mb-2 font-bold">
                                                                터미널
                                                            </p>
                                                            <div className="flex gap-1 flex-wrap">
                                                                {terminals.map((term) => (
                                                                    <button
                                                                        key={term}
                                                                        onClick={() => {
                                                                            setTerminal(term);
                                                                        }}
                                                                        className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                                                                            terminal === term
                                                                                ? "bg-white text-slate-900 shadow-sm"
                                                                                : "bg-white/20 text-white hover:bg-white/30"
                                                                        }`}
                                                                    >
                                                                        {term}터미널
                                                                    </button>
                                                                ))}
                                                                {narita && terminal === "1" && carMode === "픽업" && !picket &&
                                                                    (["남쪽", "북쪽"] as const).map(side => (
                                                                        <button
                                                                            key={side}
                                                                            aria-pressed={wing === side}
                                                                            onClick={() => {
                                                                                setWing(side);
                                                                            }}
                                                                            className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                                                                                wing === side
                                                                                    ? "bg-white text-slate-900 shadow-sm"
                                                                                    : "bg-white/20 text-white hover:bg-white/30"
                                                                            }`}
                                                                        >
                                                                            {side} 윙
                                                                        </button>
                                                                    ))}
                                                            </div>
                                                        </div>
                                                    ) : null}
                                                </div>
                                            </div>
                                        )}

                                        {googlePlace ? (
                                            <div className="bg-white text-slate-900 p-6 rounded-2xl shadow-lg border border-blue-100 animate-in slide-in-from-top-4">
                                                <div className="flex justify-between items-start md:mb-2 flex-col md:flex-row gap-4">
                                                    <div>
                                                        <p
                                                            className={`text-[10px] font-black uppercase tracking-widest md:mb-1 ${
                                                                theme === "blue"
                                                                    ? "text-blue-500"
                                                                    : "text-purple-500"
                                                            }`}
                                                        >
                                                            Google Maps
                                                        </p>

                                                        <div
                                                            className="cursor-pointer hover:underline"
                                                            onClick={() =>
                                                                window.open(
                                                                    googlePlace.url,
                                                                    "_blank",
                                                                )
                                                            }
                                                        >
                                                            <h4 className="text-xl font-black leading-tight">
                                                                {googlePlace.name}
                                                            </h4>

                                                            <p className="text-xs text-slate-400 mt-1">
                                                                {googlePlace.address}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <button
                                                        disabled={copying}
                                                        onClick={() =>
                                                            copyToClipboard(googlePlace.url)
                                                        }
                                                        className={`w-full md:w-auto text-white px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95 ${
                                                            theme === "blue"
                                                                ? "bg-blue-600 hover:bg-blue-700"
                                                                : "bg-purple-600 hover:bg-purple-700"
                                                        }`}
                                                    >
                                                        링크 복사
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="bg-white text-slate-900 p-6 rounded-2xl shadow-lg border border-blue-100">
                                                <p className="text-xs font-bold text-slate-500 mb-1">
                                                    {carMode === "픽업" ? "도착장소" : "미팅장소"} · 예약 내용 (지도 미확인)
                                                </p>
                                                <h4 className="text-xl font-black leading-tight">
                                                    {result?.dropoffLocation}
                                                </h4>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-6">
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
                                                                    unoptimized={"copyImage" in section && !!section.copyImage}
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
                    ${
                        showTopButton
                            ? "translate-y-0 opacity-100"
                            : "translate-y-20 opacity-0 pointer-events-none"
                    }
                    ${
                        theme === "blue"
                            ? "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                            : "bg-purple-600 hover:bg-purple-700 shadow-purple-200"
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
