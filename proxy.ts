import { NextResponse, type NextRequest } from "next/server";
import { cookieName, verifyStaffToken } from "./server/staff";

export function proxy(request: NextRequest) {
    const staff = verifyStaffToken(request.cookies.get(cookieName)?.value);
    const response = staff
        ? NextResponse.next()
        : NextResponse.redirect(new URL("/access", request.url));
    response.headers.set("Cache-Control", "private, no-store");
    return response;
}

export const config = { matcher: ["/", "/check", "/car"] };
