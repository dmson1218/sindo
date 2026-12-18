import { createHash } from "node:crypto";
import { z } from "zod";

export const cookieName = process.env.NODE_ENV === "production" ? "__Host-sindo" : "sindo-dev";

const links = z.record(z.string().regex(/^[a-f0-9]{64}$/), z.int().positive());

export function verifyStaffToken(token: string | undefined) {
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
    const digest = createHash("sha256").update(token).digest("hex");
    try {
        const config: unknown = JSON.parse(process.env.STAFF_LINKS ?? "");
        const expires = links.parse(config)[digest];
        if (!expires || expires <= Date.now()) return null;
        return { digest, expires };
    } catch {
        // 설정이 없거나 잘못된 경우에도 공개 접근을 허용하지 않는다.
        return null;
    }
}

export function isSameOrigin(req: Request) {
    const origin = req.headers.get("origin");
    const site = req.headers.get("sec-fetch-site");
    // Next.js가 로컬 주소를 localhost로 정규화해도 브라우저가 요청한 호스트와 비교한다.
    const url = new URL(req.url);
    const host = req.headers.get("host") ?? url.host;
    return origin === `${url.protocol}//${host}` && (!site || site === "same-origin");
}
