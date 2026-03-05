"use client";

import { CXR } from "@/constants/cxr";
import { CheckResult, ParsedData } from "@/types/check";
import Image from "next/image";
import { useState } from "react";

type ProductMode = "입국" | "출국";
type Region = "나트랑" | "다낭" | "호치민" | "하노이" | "푸꾸옥";

export default function CheckPage() {
    const [region, setRegion] = useState<Region>("나트랑");
    const [rawInput, setRawInput] = useState("");
    const [result, setResult] = useState<CheckResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(0);
    const [productMode, setProductMode] = useState<ProductMode>("입국");

    const regions: Region[] = ["나트랑", "다낭", "호치민", "하노이", "푸꾸옥"];

    const checkFlightValidity = (flightNum: string, arrivalTime: string, fullDate: string) => {
        const targetDate = new Date(fullDate);
        const targetDay = targetDate.getDay();

        const matchedSchedules = CXR.filter((s) => {
            if (s.flightNum !== flightNum || s.arrivalTime !== arrivalTime) return false;
            if (s.days && !s.days.includes(targetDay)) return false;
            return true;
        });

        if (matchedSchedules.length === 0) return { isMatch: false };

        const validSchedule = matchedSchedules.find((s) => {
            const start = s.startDate ? new Date(s.startDate) : new Date("2000-01-01");
            const end = s.endDate ? new Date(s.endDate) : new Date("2099-12-31");
            return targetDate >= start && targetDate <= end;
        });

        return { isMatch: !!validSchedule };
    };

    const handleAnalyze = async () => {
        setResult(null);
        setLoading(true);
        try {
            const response = await fetch("/api/check", {
                method: "POST",
                body: JSON.stringify({ message: rawInput }),
            });
            const data: ParsedData = await response.json();
            const validity = checkFlightValidity(data.flightNum, data.arrivalTime, data.fullDate);
            const hour = parseInt(data.arrivalTime.split(":")[0]);
            setResult({
                ...data,
                isFlightMatch: CXR.some((s) => s.flightNum === data.flightNum),
                isTimeMatch: validity.isMatch,
                isMidnight: hour >= 0 && hour <= 3,
            });
            setStep(0);
        } catch {
            alert("분석 중 오류 발생");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = async (text: string) => {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            } else {
                const textArea = document.createElement("textarea");
                textArea.value = text;
                document.body.appendChild(textArea);
                textArea.select();
                const success = document.execCommand("copy");
                document.body.removeChild(textArea);
                return success;
            }
        } catch (err) {
            console.error("복사 실패:", err);
            return false;
        }
    };

    const copyForSheet = async () => {
        if (!result) return;

        let rows;
        if (productMode === "입국") {
            rows = result.passengers.map((p, idx) => {
                const isFirst = idx === 0;
                return [
                    isFirst ? result.fullDate : "",
                    isFirst ? region : "",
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

    const sections = result
        ? productMode === "입국"
            ? [
                  {
                      title: "인사말",
                      content: `안녕하세요, 신도트립 입니다.\n"나트랑 입국 패스트트랙" 확정 안내 드립니다.`,
                      type: "text",
                  },
                  {
                      title: "확정 정보",
                      content: `[나트랑 입국 패스트트랙 확정 안내]\n베트남 도착일 : ${result.arrivalDate}\n항공편명 : ${result.flightNum}, ${result.arrivalTime}\n이용인원 : ${result.passengerDisplay}`,
                      type: "text",
                  },
                  { title: "사진 1 & 2", content: "/cxr_a_1.png", type: "image" },
                  { title: "사진 1 & 2", content: "/cxr_a_2.png", type: "image" },
                  {
                      title: "이용 방법",
                      content: `[이용방법]\n입국심사장 들어가는 입구에 (신도트립) 미팅보드 든 직원이 대기하고 있습니다. 직원에게 고객님 성함 말씀하시면 탑승권으로 정보 확인 후 [지정된 패스트트랙 라인]으로 안내 도와드립니다.\n\n★현지 스텝이 확인용 사진 요구시 여권이 아닌 티켓(탑승권)으로 제시 부탁드립니다.`,
                      type: "text",
                  },
                  {
                      title: "추천 상품",
                      content: `■ 나트랑 공항 픽업/샌딩 상품안내\nhttps://smartstore.naver.com/sindotrip/products/9097822099\n\n★ 단독차량 / NO팁 / 지연대기 무료\n\n*주간 깜란/공항인근 기준\n승용(1-2인탑승) : 13,000원\nSUV(3-4인탑승) : 18,000원\n승합(5-10인탑승) : 30,500원\n\n*주간 시내/빈펄 기준\n승용(1-2인탑승) : 19,500원\nSUV(3-4인탑승) : 24,500원\n승합(5-10인탑승) : 39,500원\n\n나트랑 주간이용 (07:00~19:59)\n※ 야간 이용 (20:00~06:59) 시 +5,000원 추가\n\n■ 나트랑 추천 상품\n1. 나트랑출발 달랏투어 한국어가이드 성인 45,500원~\n2. 나트랑출발 무이네 일출/일몰 투어 48,500원~\n\nhttps://m.site.naver.com/1uH0T\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                      type: "text",
                  },
                  { title: "사진 3", content: "/cxr_a_3.png", type: "image" },
                  {
                      title: "접수 안내",
                      content: `예약 건은 정상 접수 되었습니다.\n현장에서 어려움 있으시면 해당 카톡으로 연락주세요. 감사합니다😊`,
                      type: "text",
                  },
                  {
                      title: "구매 확정",
                      content: `★★ 확정 안내를 받으신 후에는 반드시 '구매확정' 버튼을 눌러 주시기 바랍니다.★★`,
                      type: "text",
                  },
              ]
            : [
                  {
                      title: "인사말",
                      content: `안녕하세요, 신도트립 입니다.\n"나트랑 깜란 공항 출국 패스트트랙" 확정 안내 드립니다.`,
                      type: "text",
                  },
                  {
                      title: "확정 정보",
                      content: `[나트랑 깜란 공항 출국 패스트트랙 확정 안내]\n\n★ 미팅시간\n■출국정보 : ${result.arrivalDate}, ${result.arrivalTime} (항공편 : ${result.flightNum})\n■ 미팅장소 : 나트랑 깜란공항 2층 출국장 B카운터(B1) 맞은편 부스\n■이용인원 : ${result.passengerDisplay}`,
                      type: "text",
                  },
                  { title: "사진 1", content: "/cxr_d_1.png", type: "image" },
                  { title: "사진 2 & 3", content: "/cxr_d_2.png", type: "image" },
                  { title: "사진 2 & 3", content: "/cxr_d_3.png", type: "image" },
                  {
                      title: "이용 방법",
                      content: `[이용방법]\n* 개별 체크인과 수화물 부친 후 미팅장소로 이동해주세요.\n* 미팅 후 직원이 에스코트하여 빠른출국 서비스 진행이 됩니다.`,
                      type: "text",
                  },
                  {
                      title: "추가 안내",
                      content: `[출국 패스트트랙 추가 안내]\n◇ 안내된 미팅 시간 10분 전부터 대기하며, 수속 시간을 고려해 미팅 시간 이후 10분까지 기다립니다.\n◇ 현지 공항의 혼잡도에 따라 서비스 만족도에 차이가 있을 수 있는 점 양해 부탁드립니다.`,
                      type: "text",
                  },
                  {
                      title: "지연/변동 안내",
                      content: `[항공편 지연/변동 안내]\n◆ 항공편 지연 또는 미팅 시간보다 일찍 도착하시거나 늦어지실 경우, 사전에 연락 주시면 가능한 범위 내에서 최대한 서비스 시간을 조정하여 도움드리고 있습니다.`,
                      type: "text",
                  },
                  {
                      title: "접수 안내",
                      content: `문의사항 있으시면 언제든지 연락 바랍니다. 또한 현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다😊`,
                      type: "text",
                  },
                  {
                      title: "구매 확정",
                      content: `★★ 확정 안내를 받으신 후에는 반드시 '구매확정' 버튼을 눌러 주시기 바랍니다.★★`,
                      type: "text",
                  },
              ]
        : [];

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

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-6 font-sans text-slate-900">
            <div className="max-w-7xl mx-auto space-y-8">
                <header className="flex flex-col lg:flex-row justify-between items-center border-b border-gray-200 pb-6 gap-4">
                    <h1
                        className={`text-3xl font-black tracking-tight transition-colors duration-300 ${productMode === "입국" ? "text-blue-600" : "text-purple-600"}`}
                    >
                        SINDO SMART CHECK
                    </h1>
                    <div className="flex bg-gray-200 p-1 rounded-xl">
                        {regions.map((r) => (
                            <button
                                key={r}
                                onClick={() => {
                                    setRegion(r);
                                }}
                                className={`px-4 py-1.5 rounded-xl font-bold transition-all ${
                                    region === r
                                        ? productMode === "입국"
                                            ? "bg-blue-600 text-white shadow-md"
                                            : "bg-purple-600 text-white shadow-md"
                                        : "text-gray-500 hover:text-gray-700"
                                }`}
                            >
                                {r}
                            </button>
                        ))}
                    </div>
                    <div className="flex bg-gray-200 p-1 rounded-xl">
                        <button
                            onClick={() => {
                                setProductMode("입국");
                                setStep(0);
                            }}
                            className={`px-4 py-1.5 rounded-xl font-bold transition-all ${productMode === "입국" ? "bg-blue-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"}`}
                        >
                            입국
                        </button>
                        <button
                            onClick={() => {
                                setProductMode("출국");
                                setStep(0);
                            }}
                            className={`px-4 py-1.5 rounded-xl font-bold transition-all ${productMode === "출국" ? "bg-purple-600 text-white shadow-md" : "text-gray-500 hover:text-gray-700"}`}
                        >
                            출국
                        </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-4 bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-fit">
                        <div className="mb-4 flex items-center gap-2">
                            <span
                                className={`w-2 h-2 rounded-full ${productMode === "입국" ? "bg-blue-500" : "bg-purple-500"}`}
                            ></span>
                            <span className="font-bold text-xs text-gray-500 uppercase tracking-wider">
                                {region} {productMode}
                            </span>
                        </div>
                        <textarea
                            className="w-full h-64 lg:h-[450px] p-5 bg-gray-50 border-none rounded-2xl text-[14px] leading-relaxed focus:ring-2 focus:ring-blue-500 transition-all resize-none mb-4"
                            placeholder="고객 메시지를 붙여넣으세요."
                            value={rawInput}
                            onChange={(e) => setRawInput(e.target.value)}
                        />
                        <button
                            onClick={handleAnalyze}
                            disabled={loading}
                            className={`w-full h-16 text-white rounded-2xl font-bold text-lg transition-all shadow-lg ${productMode === "입국" ? "bg-blue-600 hover:bg-blue-700 shadow-blue-100" : "bg-purple-600 hover:bg-purple-700 shadow-purple-100"}`}
                        >
                            {loading ? "데이터 분석 중..." : "입력하기"}
                        </button>
                    </div>

                    <div className="lg:col-span-8">
                        {loading ? (
                            <div className="space-y-6 animate-pulse">
                                <div className="h-64 bg-gray-200 rounded-3xl" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="h-48 bg-gray-200 rounded-3xl" />
                                    <div className="h-48 bg-gray-200 rounded-3xl" />
                                </div>
                            </div>
                        ) : !result ? (
                            <div className="h-[530px] bg-white rounded-3xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400">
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
                                    className={`p-8 rounded-3xl text-white shadow-xl ${productMode === "입국" ? "bg-blue-600 shadow-blue-100" : "bg-purple-600 shadow-purple-100"}`}
                                >
                                    <div className="flex justify-between items-center mb-6">
                                        <div className="flex flex-col">
                                            <p className="text-xl font-bold">
                                                [{region} {productMode} 패스트트랙 확정 안내]
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white/10 p-6 rounded-2xl border border-white/10 mb-4">
                                        <div className="md:col-span-3">
                                            <p className="text-xs opacity-70 mb-1">
                                                {productMode === "입국" ? "도착일" : "출국일"}
                                            </p>
                                            <p className="text-2xl font-black">
                                                {result.arrivalDate}
                                            </p>
                                        </div>
                                        <div className="md:col-span-4">
                                            <p className="text-xs opacity-70 mb-1">
                                                항공편명 / 시간
                                            </p>
                                            <p className="text-2xl font-black">
                                                {result.flightNum}, {result.arrivalTime}
                                            </p>
                                        </div>
                                        <div className="md:col-span-5">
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
                                        {(!result.isTimeMatch || result.isMidnight) && (
                                            <div className="bg-red-50 p-8 rounded-3xl border border-red-100">
                                                <h3 className="font-black text-red-600 mb-6 uppercase tracking-widest text-xs flex items-center gap-2">
                                                    <span className="w-1.5 h-4 bg-red-500 rounded-full animate-pulse"></span>{" "}
                                                    Warnings
                                                </h3>
                                                <div className="space-y-3">
                                                    {!result.isTimeMatch && (
                                                        <div className="p-5 bg-white rounded-2xl shadow-sm border border-red-200">
                                                            <p className="font-bold text-red-600 text-sm flex items-center gap-2">
                                                                ⚠️ 항공 정보 불일치
                                                            </p>
                                                            <p className="text-[12px] text-red-500 mt-1">
                                                                저장된 정보와 다릅니다. 반드시
                                                                재확인하세요.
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
                                                className={`w-1.5 h-4 rounded-full ${productMode === "입국" ? "bg-blue-500" : "bg-purple-500"}`}
                                            ></span>{" "}
                                            Relay Action
                                        </h3>
                                        <div className="grid grid-cols-1 gap-2.5">
                                            {sections.map((section, idx) => (
                                                <div key={idx} className="relative">
                                                    <button
                                                        onClick={() => handleAction(idx)}
                                                        className={`w-full p-4 rounded-2xl border-2 transition-all flex justify-between items-center ${step === idx ? (productMode === "입국" ? "border-blue-500 bg-blue-50 ring-4 ring-blue-50" : "border-purple-500 bg-purple-50 ring-4 ring-purple-50") : "border-gray-50 bg-white"}`}
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className="text-left">
                                                                <p
                                                                    className={`text-[10px] font-black ${step === idx ? (productMode === "입국" ? "text-blue-600" : "text-purple-600") : "text-gray-300 uppercase"}`}
                                                                >
                                                                    STEP 0{idx + 1}
                                                                </p>
                                                                <p
                                                                    className={`font-bold ${step === idx ? (productMode === "입국" ? "text-blue-900" : "text-purple-900") : "text-gray-600"}`}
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
                                            className={`w-full py-5 text-white rounded-2xl font-black text-lg shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98] ${productMode === "입국" ? "bg-blue-500 hover:bg-blue-600 shadow-blue-100" : "bg-purple-500 hover:bg-purple-600 shadow-purple-100"}`}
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
        </div>
    );
}
