"use client";

import { getStepCXR } from "@/constants/car/cxr";
import { getStepDAD } from "@/constants/car/dad";
import { getStepHAN } from "@/constants/car/han";
import { getStepPQC } from "@/constants/car/pqc";
import { getStepSGN } from "@/constants/car/sgn";
import { getStepTPE } from "@/constants/car/tpe";
import { copyToClipboard } from "@/utils/clipboard";
import { useJsApiLoader } from "@react-google-maps/api";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const libraries: "places"[] = ["places"];

export default function TaipeiCarPage() {
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
        libraries,
    });

    const [rawInput, setRawInput] = useState("");
    const [result, setResult] = useState<{
        bookerName: string;
        bookerEngName: string;
        passengerCount: number;
        passengerDisplay: string;
        arrivalDate: string;
        arrivalTime: string;
        flightNum: string;
        luggageInfo: string;
        dropoffLocation: string;
        fullDate: string;
    } | null>(null);

    const [googlePlace, setGooglePlace] = useState<{
        url: string;
        address: string;
        name: string;
    } | null>(null);

    const [region, setRegion] = useState("나트랑");
    const [loading, setLoading] = useState(false);
    const [showTopButton, setShowTopButton] = useState(false);
    const [carMode, setCarMode] = useState<"픽업" | "샌딩">("픽업");
    const [carType, setCarType] = useState("SUV"); // 차량 상태 추가
    const [terminal, setTerminal] = useState("1"); // 공항 터미널 정보
    const [step, setStep] = useState(0);

    const regions = ["나트랑", "호치민", "다낭", "하노이", "푸꾸옥", "대만"];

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
                return getStepCXR(
                    carMode,
                    region,
                    result,
                    carType,
                    googlePlace?.name,
                    googlePlace?.url,
                );
            case "호치민":
                return getStepSGN(
                    carMode,
                    region,
                    result,
                    carType,
                    googlePlace?.name,
                    googlePlace?.url,
                );
            case "다낭":
                return getStepDAD(
                    carMode,
                    region,
                    result,
                    carType,
                    googlePlace?.name,
                    googlePlace?.url,
                );
            case "하노이":
                return getStepHAN(
                    carMode,
                    region,
                    result,
                    carType,
                    googlePlace?.name,
                    googlePlace?.url,
                );
            case "푸꾸옥":
                return getStepPQC(
                    carMode,
                    region,
                    result,
                    carType,
                    googlePlace?.name,
                    googlePlace?.url,
                );
            case "대만":
                return getStepTPE(
                    carMode,
                    region,
                    result,
                    carType,
                    terminal,
                    googlePlace?.name,
                    googlePlace?.url,
                );
            default:
                return [];
        }
    }, [result, carMode, region, carType, terminal, googlePlace?.name, googlePlace?.url]);

    const handleAction = async (index: number) => {
        const item = sections[index];
        if (item.type === "text") {
            const success = await copyToClipboard(item.content);
            if (success) {
                setStep(index + 1);
            } else {
                alert("복사 실패");
            }
        } else {
            setStep(index + 1);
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

    const handleAnalyze = async () => {
        if (!rawInput.trim()) return;

        setLoading(true);
        setGooglePlace(null);

        try {
            const res = await fetch("/api/car", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    message: rawInput,
                }),
            });

            const data = await res.json();

            setResult(data);

            if (isLoaded && data.dropoffLocation) {
                findPlaceOnGoogle(data.dropoffLocation);
            }
        } catch (error) {
            console.error("분석 오류:", error);
            alert("데이터 분석 중 오류가 발생했습니다.");
        }
    };

    const findPlaceOnGoogle = (addressText: string) => {
        const service = new google.maps.places.PlacesService(document.createElement("div"));

        const searchRequest = {
            query: addressText,
            fields: ["name", "place_id", "formatted_address"],
        };

        service.findPlaceFromQuery(searchRequest, (results, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK && results && results[0]) {
                const placeId = results[0].place_id;

                if (!placeId) return;

                const detailRequest = {
                    placeId,
                    fields: ["name", "formatted_address", "url"],
                };

                service.getDetails(detailRequest, (place, detailStatus) => {
                    if (detailStatus === google.maps.places.PlacesServiceStatus.OK && place) {
                        setGooglePlace({
                            name: place.name || "",
                            url: place.url || "",
                            address: place.formatted_address || "",
                        });
                    }
                });
            }

            setLoading(false);
        });
    };

    const copyForSheet = async () => {
        if (!result) return;

        let rows;
        if (carMode === "픽업") {
            rows = [
                result.fullDate,
                result.bookerName,
                region + " 픽업",
                carType === "승용차" ? "4S" : carType === "SUV" ? "7S" : "16S",
                result.arrivalTime,
                result.flightNum,
                result.bookerEngName,
                result.passengerCount,
                region + " 국제 공항",
                googlePlace?.name,
            ].join("\t");
        } else if (carMode === "샌딩") {
            rows = [
                result.fullDate,
                result.bookerName,
                region + " 샌딩",
                carType === "승용차" ? "4S" : carType === "SUV" ? "7S" : "16S",
                result.arrivalTime,
                "-",
                result.bookerEngName,
                result.passengerCount,
                googlePlace?.name,
                region + " 국제 공항",
            ].join("\t");
        } else {
            rows = "";
        }

        const success = await copyToClipboard(rows);
        if (success) {
            alert(`차량 시트 양식으로 복사되었습니다.`);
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
                        <div className="flex text-sm bg-gray-200 p-1 rounded-xl">
                            {regions.map((r) => (
                                <button
                                    key={r}
                                    onClick={() => {
                                        setRegion(r);
                                        // 지역 변경 시 밴/승합차 호환 처리
                                        if (r === "대만" && carType === "승합차") setCarType("밴");
                                        if (r !== "대만" && carType === "밴") setCarType("승합차");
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
                            onClick={() => {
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
                            onClick={() => {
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
                            disabled={loading || !isLoaded}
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
                                                            {(region === "대만"
                                                                ? ["승용차", "SUV", "밴"]
                                                                : ["승용차", "SUV", "승합차"]
                                                            ).map((type) => (
                                                                <button
                                                                    key={type}
                                                                    onClick={() => setCarType(type)}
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
                                                            {result.flightNum}, {result.arrivalTime}
                                                        </p>
                                                    </div>
                                                    {region === "대만" ? (
                                                        <div className="col-span-1 md:col-span-2">
                                                            <p className="text-xs opacity-70 mb-2 font-bold">
                                                                터미널
                                                            </p>
                                                            <div className="flex gap-1 flex-wrap">
                                                                {["1", "2"].map((term) => (
                                                                    <button
                                                                        key={term}
                                                                        onClick={() =>
                                                                            setTerminal(term)
                                                                        }
                                                                        className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                                                                            terminal === term
                                                                                ? "bg-white text-slate-900 shadow-sm"
                                                                                : "bg-white/20 text-white hover:bg-white/30"
                                                                        }`}
                                                                    >
                                                                        {term}터미널
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    ) : null}
                                                </div>
                                            </div>
                                        )}

                                        {googlePlace && (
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
                                                            Google Maps Verified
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
                                                                    alt="guide"
                                                                />
                                                            )}
                                                        </div>
                                                        <div
                                                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${step > idx ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"}`}
                                                        >
                                                            {step > idx ? "✓" : idx + 1}
                                                        </div>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <button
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
