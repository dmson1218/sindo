import { strict as assert } from "node:assert";
import { test } from "node:test";
import { carRequestSchema, readValidatedRequest, readAnalysisRequest } from "../server/analysisRequest";

function request(body: BodyInit | null, headers: Record<string, string> = {}) {
    return new Request("https://example.test/api/check", {
        method: "POST",
        headers: { "content-type": "application/json; charset=utf-8", ...headers },
        body,
    });
}

async function rejected(req: Request, status: number) {
    const result = await readAnalysisRequest(req);
    assert.ok(result instanceof Response);
    assert.equal(result.status, status);
    assert.equal(result.headers.get("cache-control"), "no-store");
    assert.ok(!(await result.text()).includes("가상예약자"));
}

test("앞뒤 공백만 제거하고 여러 줄 메시지를 유지", async () => {
    const message = "가상예약자\n픽업 2명";
    assert.equal(await readAnalysisRequest(request(JSON.stringify({ message: " " + message + " " }))), message);
});

test("누락, 공백, 잘못된 JSON 및 추가 필드를 거부", async () => {
    for (const body of [null, "", "{", "null", "[]", "{}", '{"message":null}', '{"message":1}',
        '{"message":"   "}', '{"message":["가상예약자"]}', '{"message":"가상예약자","role":"admin"}']) {
        await rejected(request(body), 400);
    }
    await rejected(request(new Uint8Array([0xff])), 400);
    await rejected(request("{}", { "content-type": "text/plain" }), 415);
});

test("메시지 글자 수와 실제 본문 바이트 수를 각각 제한", async () => {
    const message = "가".repeat(8000);
    assert.equal(await readAnalysisRequest(request(JSON.stringify({ message }))), message);
    await rejected(request(JSON.stringify({ message: message + "나" })), 400);
    await rejected(request("{}", { "content-length": "32769" }), 413);
    const oversized = " ".repeat(32768) + '{"message":"가상예약자"}';
    await rejected(request(oversized), 413);
    await rejected(request(oversized, { "content-length": "2" }), 413);
});

test("차량만 픽업 또는 샌딩 모드를 필수로 받으며 추가 필드는 거부한다", async () => {
    const message = "가상예약자 가상호텔 타오위안 공항";
    for (const mode of ["픽업", "샌딩"]) {
        const body = JSON.stringify({ mode, message });
        assert.deepEqual(await readValidatedRequest(request(body), carRequestSchema), { mode, message });
        await rejected(request(body), 400);
    }
    for (const fields of [{}, { mode: "기타" }, { mode: ["픽업"] }, { mode: "샌딩", extra: 1 }]) {
        const result = await readValidatedRequest(request(JSON.stringify({ message, ...fields })), carRequestSchema);
        assert.ok(result instanceof Response);
        assert.equal(result.status, 400);
    }
});

test("간사이·나리타·하네다 공항 코드만 차량 요청의 선택 항목으로 허용한다", () => {
    const input = { message: "가상 예약", mode: "픽업", airport: "KIX" };
    assert.deepEqual(carRequestSchema.parse(input), input);
    const narita = { ...input, airport: "NRT" };
    assert.deepEqual(carRequestSchema.parse(narita), narita);
    const haneda = { ...input, airport: "HND" };
    assert.deepEqual(carRequestSchema.parse(haneda), haneda);
    assert.equal(carRequestSchema.safeParse({ ...input, airport: "unknown" }).success, false);
});
