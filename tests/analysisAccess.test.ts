import { strict as assert } from "node:assert";
import { createHash, randomBytes } from "node:crypto";
import { test, afterEach } from "node:test";
import { NextRequest } from "next/server";
import { cookieName, verifyStaffToken } from "../server/staff";
import { createAnalysisGuard } from "../server/analysisAccess";
import { proxy } from "../proxy";

const original = process.env.STAFF_LINKS;
afterEach(() => {
    if (original === undefined) delete process.env.STAFF_LINKS;
    else process.env.STAFF_LINKS = original;
});

const origin = "https://example.test";
const token = randomBytes(32).toString("base64url");
const digest = createHash("sha256").update(token).digest("hex");

function request(value: string, headers: Record<string, string> = {}) {
    return new NextRequest(origin + "/api/check", {
        method: "POST",
        headers: { origin, "content-type": "application/json", cookie: `${cookieName}=${value}`, ...headers },
        body: JSON.stringify({ message: "가상 예약" }),
    });
}

test("설정 누락, 형식 오류, 만료, 위조 또는 철회된 링크 차단", async () => {
    const guard = createAnalysisGuard();
    delete process.env.STAFF_LINKS;
    assert.equal(verifyStaffToken(token), null);
    for (const config of ["invalid", "{}", JSON.stringify({ [digest]: Date.now() - 1 })]) {
        process.env.STAFF_LINKS = config;
        const res = await guard(request(token));
        assert.ok(res instanceof Response);
        assert.equal(res.status, 401);
    }
    process.env.STAFF_LINKS = JSON.stringify({ [digest]: Date.now() + 60000 });
    assert.equal(verifyStaffToken(digest), null);
    assert.equal(verifyStaffToken(randomBytes(32).toString("base64url")), null);
    assert.equal(proxy(new NextRequest(origin)).headers.get("location"), origin + "/access");
    assert.equal(proxy(request(token)).status, 200);
    assert.equal(await guard(request(token)), "가상 예약");
    process.env.STAFF_LINKS = "{}";
    assert.equal(verifyStaffToken(token), null);
});

test("인증된 쿠키가 있어도 외부 출처 요청 거부", async () => {
    process.env.STAFF_LINKS = JSON.stringify({ [digest]: Date.now() + 60000 });
    const guard = createAnalysisGuard();
    for (const req of [request(token, { origin: "https://other.test" }),
        request(token, { origin: "null" }), request(token, { "sec-fetch-site": "cross-site" })]) {
        const res = await guard(req);
        assert.ok(res instanceof Response);
        assert.equal(res.status, 403);
    }
});

test("링크별 분당 20건 제한 및 별도 링크의 정상 접근", async () => {
    const second = randomBytes(32).toString("base64url");
    const secondDigest = createHash("sha256").update(second).digest("hex");
    const expiry = Date.now() + 120000;
    process.env.STAFF_LINKS = JSON.stringify({ [digest]: expiry, [secondDigest]: expiry });
    const guard = createAnalysisGuard();
    for (let i = 0; i < 20; i++) assert.equal(await guard(request(token)), "가상 예약");
    const res = await guard(request(token));
    assert.ok(res instanceof Response);
    assert.equal(res.status, 429);
    assert.ok(Number(res.headers.get("retry-after")) > 0);
    assert.equal(await guard(request(second)), "가상 예약");
});

test("직원용 링크 교환 시 같은 출처만 허용하고 HTTP 전용 쿠키 발급", async () => {
    const { POST } = await import("../app/api/access/route");
    process.env.STAFF_LINKS = JSON.stringify({ [digest]: Date.now() + 60000 });
    const exchange = (source: string, value: string) => POST(new Request(origin + "/api/access", {
        method: "POST", headers: { origin: source, authorization: `Bearer ${value}` },
    }));
    assert.equal(exchange("https://other.test", token).status, 403);
    assert.equal(exchange(origin, digest).status, 401);
    const response = exchange(origin, token);
    assert.equal(response.status, 204);
    const cookie = response.headers.get("set-cookie") ?? "";
    assert.ok(cookie.includes("HttpOnly") && cookie.includes("SameSite=lax"));
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(await response.text(), "");
});
