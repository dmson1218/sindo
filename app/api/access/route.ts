import { NextResponse } from "next/server";
import { cookieName, isSameOrigin, verifyStaffToken } from "../../../server/staff";
import { rejectRequest } from "../../../server/analysisRequest";

export function POST(req: Request) {
    if (!isSameOrigin(req)) return rejectRequest(403, "허용되지 않은 요청입니다.");
    const token = req.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
    const staff = verifyStaffToken(token);
    if (!token || !staff) return rejectRequest(401, "직원용 링크를 확인해 주세요.");

    const response = new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    response.cookies.set(cookieName, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: new Date(staff.expires),
    });
    return response;
}
