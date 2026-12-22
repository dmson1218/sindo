import { findCarPlace } from "../utils/carPlace";
import { test } from "node:test";
import { strict as assert } from "node:assert";
import { getStepCXR } from "../constants/car/cxr";
import { getStepDAD } from "../constants/car/dad";
import { getStepHAN } from "../constants/car/han";
import { getStepPQC } from "../constants/car/pqc";
import { getStepSGN } from "../constants/car/sgn";
import { getStepTPE } from "../constants/car/tpe";
import { formatCarRow, parseCarResult, resolveCarPlace } from "../utils/car";

const booking = {
    fullDate: "2030-01-01", arrivalDate: "1/1", arrivalTime: "09:00",
    bookerName: "가상예약자", bookerEngName: "TEST", flightNum: "TEST01",
    passengerCount: 2, passengerDisplay: "2명", luggageInfo: "없음",
    dropoffLocation: " 가상호텔\n테스트로 1 ",
};
const result = parseCarResult(booking);

for (const [region, steps] of [
    ["나트랑", getStepCXR], ["호치민", getStepSGN], ["다낭", getStepDAD],
    ["하노이", getStepHAN], ["푸꾸옥", getStepPQC], ["대만", getStepTPE],
] as const) {
    test(region + " 차량 안내문에 예약 장소 반영", () => {
        const pickup = steps("픽업", region, result, "SUV", "1");
        assert.ok(pickup.some(s => s.content.includes("도착장소 : 가상호텔 테스트로 1")));
        assert.ok(pickup.every(s => !s.content.includes("undefined")));
        if (region !== "대만") {
            const sending = steps("샌딩", region, result, "SUV");
            assert.ok(sending.some(s => s.content.includes("미팅장소 : 가상호텔 테스트로 1")));
        }
    });
}

test("시트에서 픽업과 샌딩의 출발지 및 도착지 순서 유지", () => {
    const row = (mode: "픽업" | "샌딩") => formatCarRow(result, "다낭", mode, "SUV").split("\t");
    assert.deepEqual(row("픽업").slice(8), ["다낭 국제 공항", "가상호텔 테스트로 1"]);
    assert.deepEqual(row("샌딩").slice(8), ["가상호텔 테스트로 1", "다낭 국제 공항"]);
});

test("장소 누락과 잘못된 분석 결과 처리", () => {
    const missing = parseCarResult({ ...booking, dropoffLocation: "" });
    assert.equal(missing.dropoffLocation, "장소 확인 필요");
    const notice = getStepDAD("샌딩", "다낭", missing, "SUV");
    assert.ok(notice.some(s => s.content.includes("미팅장소 : 장소 확인 필요\n")));
    assert.throws(() => parseCarResult({ ...booking, dropoffLocation: {} }));
    assert.throws(() => parseCarResult({ error: "실패" }));
});

test("장소 검색 결과를 픽업 링크, 샌딩 미팅장소와 시트에 적용", async () => {
    const place = { name: "가상리조트", address: "테스트로 1", url: "https://example.com/test-place" };
    const resolved = await resolveCarPlace(result, async query => {
        assert.equal(query, "가상호텔 테스트로 1");
        return place;
    });
    assert.deepEqual(resolved.place, place);
    assert.equal(resolved.dropoffLocation, result.dropoffLocation);
    for (const steps of [getStepCXR, getStepSGN, getStepDAD, getStepHAN, getStepPQC, getStepTPE]) {
        const pickup = steps("픽업", "테스트", resolved, "SUV", "1");
        assert.ok(pickup.some(s => s.content.includes("도착장소 : 가상리조트\n( https://example.com/test-place )")));
        if (steps !== getStepTPE) {
            const sending = steps("샌딩", "테스트", resolved, "SUV");
            assert.ok(sending.some(s => s.content.includes("미팅장소 : 가상리조트 숙소 앞")));
        }
    }
    assert.equal(formatCarRow(resolved, "다낭", "픽업", "SUV").split("\t")[9], place.name);
    assert.equal(formatCarRow(resolved, "다낭", "샌딩", "SUV").split("\t")[8], place.name);
});

test("검색 실패 시 예약 장소 유지 및 주소 누락 시 검색 생략", async () => {
    assert.equal(await resolveCarPlace(result, async () => null), result);
    assert.equal(await resolveCarPlace(result, async () => { throw new Error("조회 실패"); }), result);
    const empty = parseCarResult({ ...booking, dropoffLocation: "" });
    let called = false;
    await resolveCarPlace(empty, async () => { called = true; return null; });
    assert.equal(called, false);
});

test("Places 텍스트 검색 한 번으로 장소명과 주소, 지도 링크 조회", async () => {
    const place = await findCarPlace(result.dropoffLocation, async request => {
        assert.deepEqual(request, {
            textQuery: result.dropoffLocation,
            fields: ["displayName", "formattedAddress", "googleMapsURI"],
            maxResultCount: 1,
        });
        return { places: [{
            displayName: "가상호텔",
            formattedAddress: "테스트로 1",
            googleMapsURI: "https://example.com/place",
        }] };
    });
    assert.deepEqual(place, {
        name: "가상호텔",
        address: "테스트로 1",
        url: "https://example.com/place",
    });
});

test("Places 결과가 없거나 불완전하면 예약 장소 유지", async () => {
    const query = result.dropoffLocation;
    assert.equal(await findCarPlace(query, async () => ({ places: [] })), null);
    assert.equal(await findCarPlace(query, async () => ({ places: [{ displayName: "가상호텔" }] })), null);
    const place = await findCarPlace(query, async () => ({
        places: [{ displayName: "가상호텔", googleMapsURI: "https://example.com/place" }],
    }));
    assert.equal(place?.address, query);
});

test("대만 샌딩은 숙소에서 선택한 타오위안 터미널까지 5단계로 안내한다", () => {
    for (const terminal of ["1", "2"]) {
        const steps = getStepTPE("샌딩", "대만", result, "밴", terminal);
        assert.deepEqual(steps.map(step => step.title),
            ["인사말", "확정 정보", "추가 안내", "추천 상품", "접수 안내"]);
        assert.ok(steps.every(step => step.type === "text" && !step.content.includes("undefined")));
        for (const detail of ["가상예약자", "2명", "밴", "1/1, 09:00", "가상호텔 테스트로 1",
            `타오위안 공항 (${terminal}) 터미널`, "TEST01"]) {
            assert.ok(steps[1].content.includes(detail));
        }
        assert.match(steps[2].content, /10분간 무료 대기/);
    }
});
