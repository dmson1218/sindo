"use client";

import { useState } from "react";

export default function BookingPage() {
    const [classification, setClassification] = useState("");
    const [bookingSource, setBookingSource] = useState("");
    const [bookerName, setBookerName] = useState("");
    const [flightNum, setFlightNum] = useState("");
    const [arrivalDateTime, setArrivalDateTime] = useState("");
    const [passengers, setPassengers] = useState([{ engName: "", birth: "" }]);

    const handleDateTimeChange = (value: string) => {
        const v = value.replace(/[^0-9]/g, "");
        let formatted = "";

        if (v.length <= 4) formatted = v;
        else if (v.length <= 6) formatted = `${v.slice(0, 4)}-${v.slice(4)}`;
        else if (v.length <= 8) formatted = `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6)}`;
        else if (v.length <= 10)
            formatted = `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)} ${v.slice(8)}`;
        else
            formatted = `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)} ${v.slice(8, 10)}:${v.slice(10, 12)}`;

        setArrivalDateTime(formatted);
    };

    const addPassenger = () => setPassengers([...passengers, { engName: "", birth: "" }]);

    const removePassenger = (index: number) => {
        if (passengers.length === 1) return;
        setPassengers(passengers.filter((_, i) => i !== index));
    };

    const updatePassenger = (index: number, field: string, value: string) => {
        const newPassengers = [...passengers];
        newPassengers[index] = { ...newPassengers[index], [field]: value };
        setPassengers(newPassengers);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!classification) {
            alert("구매하신 상품을 선택해 주세요.");
            return;
        }
        if (arrivalDateTime.length !== 16) {
            alert("도착 일시를 정확히 입력해 주세요. (예: 2026-02-24 10:30)");
            return;
        }
        if (!confirm("정보를 등록할까요?")) return;

        const [datePart, timePart] = arrivalDateTime.split(" ");

        try {
            const response = await fetch("/api/booking", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bookingSource,
                    bookerName,
                    arrivalDate: datePart,
                    arrivalTime: timePart,
                    flightNum,
                    classification,
                    passengers,
                }),
            });
            const result = await response.json();
            if (result.status === "success") {
                alert("등록 완료");
                setBookerName("");
                setArrivalDateTime("");
                setFlightNum("");
                setClassification("");
                setBookingSource("");
                setPassengers([{ engName: "", birth: "" }]);
            } else {
                alert("등록 실패: " + result.message);
            }
        } catch {
            alert("오류 발생");
        }
    };

    return (
        <div className="min-h-screen bg-white font-sans text-gray-900 pb-10">
            <header className="bg-white border-b px-4 py-4 sticky top-0 z-10">
                <h1 className="text-xl font-extrabold text-center">🇹🇭 태국 패스트트랙 예약</h1>
            </header>

            <main className="max-w-md mx-auto p-5">
                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <span className="w-1.5 h-5 bg-blue-600 rounded-full"></span> 구매 정보
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 ml-1">
                                        구매처
                                    </label>
                                    <select
                                        className={`w-full h-12 px-4 bg-gray-50 border-none rounded-xl text-[15px] focus:ring-2 focus:ring-blue-500 appearance-none font-medium ${!bookingSource ? "text-gray-400" : "text-gray-900"}`}
                                        value={bookingSource}
                                        onChange={(e) => setBookingSource(e.target.value)}
                                        required
                                    >
                                        <option value="" disabled>
                                            구매처를 선택해 주세요
                                        </option>
                                        <option value="네이버">네이버</option>
                                        <option value="카카오톡">카카오톡</option>
                                        <option value="카페24">신도트립 자사몰</option>
                                        <option value="마이리얼트립">마이리얼트립</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 ml-1">
                                        구매자명
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="한글 실명"
                                        className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl text-[15px] focus:ring-2 focus:ring-blue-500"
                                        value={bookerName}
                                        onChange={(e) => setBookerName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-gray-400 ml-1">
                                    구매 상품
                                </label>
                                <select
                                    className={`w-full h-12 px-4 bg-gray-50 border-none rounded-xl text-[15px] focus:ring-2 focus:ring-blue-500 appearance-none font-medium ${!classification ? "text-gray-400" : "text-gray-900"}`}
                                    value={classification}
                                    onChange={(e) => setClassification(e.target.value)}
                                    required
                                >
                                    <option value="" disabled>
                                        구매하신 상품을 선택해 주세요
                                    </option>
                                    <option value="방콕 수완나품 공항 입국 패스트트랙">
                                        방콕 수완나품 공항 입국 패스트트랙
                                    </option>
                                    <option value="방콕 수완나품 공항 출국 패스트트랙">
                                        방콕 수완나품 공항 출국 패스트트랙
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <span className="w-1.5 h-5 bg-blue-600 rounded-full"></span> 항공 정보
                        </h2>

                        <section className="bg-blue-50 p-3 rounded-2xl border border-blue-100 text-[13px] text-blue-800 leading-relaxed font-medium">
                            📢 항공 일정에 따라{" "}
                            <span className="font-bold underline underline-offset-4">
                                출발일과 도착일이 다를 수 있습니다.
                            </span>
                        </section>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-gray-400 ml-1">
                                    항공편명
                                </label>
                                <input
                                    type="text"
                                    placeholder="(예: KE001)"
                                    className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl text-[15px] focus:ring-2 focus:ring-blue-500"
                                    value={flightNum}
                                    onChange={(e) => setFlightNum(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-gray-400 ml-1">
                                    도착일시 (숫자만 입력)
                                </label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="2026-02-23 15:30"
                                    maxLength={16}
                                    className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl text-[15px] focus:ring-2 focus:ring-blue-500"
                                    value={arrivalDateTime}
                                    onChange={(e) => handleDateTimeChange(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <span className="w-1.5 h-5 bg-blue-600 rounded-full"></span> 탑승객 명단
                        </h2>

                        <section className="bg-blue-50 p-3 rounded-2xl border border-blue-100 text-[13px] text-blue-800 leading-relaxed font-medium">
                            📢{" "}
                            <span className="font-bold underline underline-offset-4">
                                구매자 본인을 포함
                            </span>
                            해 전체 탑승객을 입력해 주세요.
                        </section>

                        <div className="space-y-4">
                            {passengers.map((p, idx) => (
                                <div
                                    key={idx}
                                    className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm space-y-4 relative"
                                >
                                    <div className="flex justify-between items-center">
                                        <span className="text-[11px] font-black text-blue-500 tracking-wider">
                                            PASSENGER {idx + 1}
                                        </span>
                                        {passengers.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removePassenger(idx)}
                                                className="text-[11px] text-gray-300 font-bold"
                                            >
                                                삭제
                                            </button>
                                        )}
                                    </div>
                                    <div className="space-y-3">
                                        <input
                                            type="text"
                                            placeholder="여권 영문 성함"
                                            className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl text-[14px] focus:ring-2 focus:ring-blue-500"
                                            value={p.engName}
                                            onChange={(e) =>
                                                updatePassenger(
                                                    idx,
                                                    "engName",
                                                    e.target.value.toUpperCase(),
                                                )
                                            }
                                            required
                                        />
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            placeholder="생년월일 (8자리: 19900101)"
                                            maxLength={8}
                                            className="w-full h-12 px-4 bg-gray-50 border-none rounded-xl text-[14px] focus:ring-2 focus:ring-blue-500"
                                            value={p.birth}
                                            onChange={(e) =>
                                                updatePassenger(
                                                    idx,
                                                    "birth",
                                                    e.target.value.replace(/[^0-9]/g, ""),
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={addPassenger}
                            className="w-full text-[13px] bg-blue-50 text-blue-600 py-2 rounded-lg font-bold active:scale-95 transition-all"
                        >
                            + 인원 추가
                        </button>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            className="w-full h-16 bg-gray-900 text-white rounded-2xl font-bold text-lg shadow-xl active:scale-[0.98] transition-all"
                        >
                            예약 정보 등록하기
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}
