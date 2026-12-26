import { strict as assert } from "node:assert";
import { test } from "node:test";
import { carResponse, carResponseFor, checkResponse, validatedResponse } from "../utils/aiResponse";
import { parseCarResult } from "../utils/car";

const schedule = { fullDate: "2030-01-01", arrivalTime: "00:30", flightNum: "7c2303" };
const passenger = { name: " test/one ", birth: "990101", kor: "가상일" };
const check = { ...schedule, passengers: [passenger] };
const car = { ...schedule, passengerCount: 2, dropoffLocation: "가상호텔\n테스트로 1" };

test("입출국 예약에서 연도 경계 미팅 시간, 생년월일, 대표자와 인원 표시 유지", async () => {
    const response = await validatedResponse(checkResponse, async () => JSON.stringify({
        ...check, passengers: [passenger, { name: "test/two", birth: "2000-02-29" }],
        passengerCount: 80, extra: "무시",
    }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
        ...schedule, flightNum: "7C2303", arrivalDate: "1/1 (화)",
        meetingDate: "12/31 (월)", meetingTime: "22:30",
        passengers: [
            { name: "TEST/ONE", birth: "01-01-1999" },
            { name: "TEST/TWO", birth: "29-02-2000" },
        ],
        bookerName: "TEST/ONE", passengerCount: 2, passengerDisplay: "2명 (가상일님 외 1명)",
    });
});

test("두 자리 연도 경계와 한글 이름 누락 시 표시 유지", () => {
    for (const [birth, year] of [["050101", "2005"], ["310101", "1931"]]) {
        const data = checkResponse.parse({ ...check, passengers: [{ name: "TEST", birth }] });
        assert.equal(data.passengers[0].birth, "01-01-" + year);
        assert.equal(data.passengerDisplay, "1명 (고객님)");
    }
});

test("차량 예약에서 샌딩 항공편 생략, 여러 줄 주소 정리 및 미검증 장소 정보 제외", async () => {
    const response = await validatedResponse(carResponse, async () => JSON.stringify({
        ...car, flightNum: null, place: { url: "가상링크" }, passengers: [passenger],
    }));
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.deepEqual(data, {
        ...car, flightNum: "", dropoffLocation: "가상호텔 테스트로 1", luggageInfo: "",
        bookerName: "예약자", bookerEngName: "BOOKER", passengerDisplay: "2명", arrivalDate: "1/1 (화)",
    });
    assert.equal(parseCarResult(data).dropoffLocation, "가상호텔 테스트로 1");
    const missing = carResponse.parse({ ...car, dropoffLocation: null, flightNum: "" });
    assert.equal(parseCarResult(missing).dropoffLocation, "장소 확인 필요");
});

test("두 API 모두 잘못된 날짜, 시간, 항공편 및 타입 거부", () => {
    for (const fields of [
        { fullDate: "2029-02-29" }, { fullDate: "2030-04-31" }, { fullDate: undefined },
        { arrivalTime: "24:00" }, { arrivalTime: "09:60" }, { arrivalTime: 900 },
        { flightNum: "AB1" }, { flightNum: [] }, { bookerName: {} },
    ]) {
        assert.equal(checkResponse.safeParse({ ...check, ...fields }).success, false);
        assert.equal(carResponse.safeParse({ ...car, ...fields }).success, false);
    }
});

test("탑승객 누락, 잘못된 이름, 생년월일 및 일부 탑승객 오류 거부", () => {
    for (const passengers of [
        null, [], {}, [null], [passenger, { ...passenger, name: " " }],
        [{ ...passenger, kor: 1 }], ...[undefined, "990230", "20230229", "xx990101", 990101, "123"]
            .map(birth => [{ ...passenger, birth }]),
    ]) {
        assert.equal(checkResponse.safeParse({ ...check, passengers }).success, false);
    }
});

test("차량 인원수는 양의 정수만 허용하고 잘못된 장소와 수하물 타입 거부", () => {
    for (const passengerCount of [undefined, null, "2", 0, -1, 1.5, Infinity, 1e20]) {
        assert.equal(carResponse.safeParse({ ...car, passengerCount }).success, false);
    }
    for (const invalid of [{ dropoffLocation: {} }, { luggageInfo: [] }, { bookerEngName: 1 }]) {
        assert.equal(carResponse.safeParse({ ...car, ...invalid }).success, false);
    }
});

test("JSON 오류, 스키마 불일치 및 외부 API 실패 시 원문과 내부 오류 미노출", async () => {
    for (const schema of [checkResponse, carResponse]) {
        for (const generate of [
            async () => "가상예약 잘린 응답 {",
            async () => JSON.stringify({ bookerName: "가상예약" }),
            async () => "null",
            async () => { throw new Error("가상예약 내부 오류"); },
        ]) {
            const response = await validatedResponse(schema, generate);
            assert.equal(response.status, 502);
            assert.deepEqual(await response.json(), { error: "분석 실패" });
        }
    }
});

test("공항과 호텔이 함께 있으면 샌딩은 출발 숙소, 픽업은 도착 숙소를 선택한다", () => {
    const airport = "타오위안 국제공항 2터미널";
    for (const mode of ["샌딩", "픽업"] as const) {
        const data = carResponseFor(mode).parse({
            ...car,
            departureLocation: mode === "샌딩" ? car.dropoffLocation : airport,
            dropoffLocation: mode === "샌딩" ? airport : car.dropoffLocation,
        });
        assert.equal(parseCarResult(data).dropoffLocation, "가상호텔 테스트로 1");
        assert.ok(!("departureLocation" in data));
    }
});

test("샌딩 출발지 누락 시 공항으로 대체하지 않고 잘못된 타입은 거부한다", () => {
    const schema = carResponseFor("샌딩");
    const sending = { ...car, dropoffLocation: "타오위안 국제공항 2터미널" };
    assert.equal(parseCarResult(schema.parse(sending)).dropoffLocation, "장소 확인 필요");
    assert.equal(schema.safeParse({ ...sending, departureLocation: [] }).success, false);
});
