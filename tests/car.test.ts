import { test } from "node:test";
import { strict as assert } from "node:assert";
import { getStepCXR } from "../constants/car/cxr";
import { getStepDAD } from "../constants/car/dad";
import { getStepHAN } from "../constants/car/han";
import { getStepPQC } from "../constants/car/pqc";
import { getStepSGN } from "../constants/car/sgn";
import { getStepTPE } from "../constants/car/tpe";
import { formatCarRow, parseCarResult } from "../utils/car";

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
