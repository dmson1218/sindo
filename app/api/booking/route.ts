import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const data = await request.json();
        const GAS_URL = process.env.NEXT_PUBLIC_GAS_URL;

        if (!GAS_URL) {
            return NextResponse.json({ error: "GAS URL is missing" }, { status: 500 });
        }

        const response = await fetch(GAS_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        const result = await response.json();
        return NextResponse.json(result);
    } catch {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
