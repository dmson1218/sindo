"use client";

import { useEffect, useState } from "react";

export default function AccessPage() {
    const [message, setMessage] = useState("관리자에게 받은 직원용 링크로 접속해 주세요.");

    useEffect(() => {
        const authenticate = async () => {
            const token = window.location.hash.slice(1);
            if (!token) return;
            window.history.replaceState(null, "", "/access");
            if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
                setMessage("직원용 링크의 주소를 다시 확인해 주세요.");
                return;
            }

            setMessage("접속 권한을 확인하고 있습니다.");
            try {
                const response = await fetch("/api/access", {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                    redirect: "error",
                });
                if (response.status === 204) window.location.replace("/");
                else setMessage("유효하지 않거나 만료된 링크입니다. 관리자에게 새 링크를 요청해 주세요.");
            } catch {
                setMessage("인증하지 못했습니다. 직원용 링크를 다시 열어 주세요.");
            }
        };

        void authenticate();
        window.addEventListener("hashchange", authenticate);
        return () => window.removeEventListener("hashchange", authenticate);
    }, []);

    return (
        <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6 text-center">
            <div>
                <h1 className="text-2xl font-black text-slate-900">SINDO SMART CHECK</h1>
                <p className="mt-4 text-gray-600" role="status">{message}</p>
            </div>
        </main>
    );
}
