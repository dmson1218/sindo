"use client";

import { ArrowRight, Car, ClipboardCheck, Zap } from "lucide-react";
import Link from "next/link";

// 입력해야 하는 시트 바로가기 버튼 만들면 괜찮을 듯
// 챗봇?

export default function Home() {
    const menus = [
        {
            title: "패스트트랙",
            description: "입국 / 출국",
            icon: <Zap className="w-8 h-8 text-blue-600" />,
            link: "/check",
            bgColor: "bg-blue-50",
            hoverColor: "hover:border-blue-500",
            textColor: "text-blue-600",
        },
        {
            title: "차량",
            description: "픽업 / 샌딩 / 단독",
            icon: <Car className="w-8 h-8 text-emerald-600" />,
            link: "/car",
            bgColor: "bg-emerald-50",
            hoverColor: "hover:border-emerald-500",
            textColor: "text-emerald-600",
        },
        {
            title: "투어",
            description: "현지 투어",
            icon: <ClipboardCheck className="w-8 h-8 text-orange-500" />,
            link: "/tour",
            bgColor: "bg-orange-50",
            hoverColor: "hover:border-orange-500",
            textColor: "text-orange-500",
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 font-sans text-slate-900">
            <div className="max-w-4xl w-full space-y-12">
                <header className="text-center space-y-4">
                    <div className="flex justify-center mb-4">
                        <div className="bg-slate-900 text-white px-3 py-1 rounded-md text-[10px] font-bold tracking-[0.2em] uppercase">
                            Admin Console
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900">
                        SINDO <span className="text-blue-600">SMART</span> CHECK
                    </h1>
                    <p className="text-gray-500 font-medium text-lg">
                        운영 효율화를 위한 예약 데이터 검증 및 관리 시스템
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {menus.map((menu, idx) => (
                        <Link key={idx} href={menu.link} className="group">
                            <div
                                className={`relative h-full p-8 bg-white border-2 border-transparent rounded-[32px] shadow-sm transition-all duration-300 transform group-hover:-translate-y-2 group-hover:shadow-xl ${menu.hoverColor}`}
                            >
                                <div
                                    className={`w-16 h-16 ${menu.bgColor} rounded-2xl flex items-center justify-center mb-8`}
                                >
                                    {menu.icon}
                                </div>

                                <div className="space-y-3">
                                    <h2 className="text-2xl font-black tracking-tight group-hover:text-slate-900">
                                        {menu.title}
                                    </h2>
                                    <p className="text-gray-400 text-sm leading-relaxed">
                                        {menu.description}
                                    </p>
                                </div>

                                <div className="mt-8 flex items-center gap-2 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className={menu.textColor}>시스템 접속</span>
                                    <ArrowRight className={`w-4 h-4 ${menu.textColor}`} />
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                <footer className="pt-8 border-t border-gray-200">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-gray-400">
                        <p className="text-sm font-medium">© 2026 SINDOTRIP</p>
                        <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest">
                            <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                System Normal
                            </span>
                            <span className="text-gray-300">|</span>
                            <span>v0.1.0</span>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}
