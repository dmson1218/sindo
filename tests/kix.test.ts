import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { getStepKIX } from "../constants/car/kix";
import { carResponseFor } from "../utils/aiResponse";
import { formatCarRow } from "../utils/car";
import { todayInJapan } from "../utils/japanDate";

const hotel = "가상호텔 [テストホテル]";
const input = {
    fullDate: "2030-01-01", arrivalTime: "18:05", flightNum: "TW305",
    bookerName: "가상고객", passengerCount: 3, dropoffLocation: hotel,
};
const place = { name: "가상호텔", address: "테스트", url: "https://example.com/hotel" };
const pickup = { ...carResponseFor("픽업").parse(input), place };
const sending = { ...carResponseFor("샌딩").parse({
    ...input, departureLocation: hotel, dropoffLocation: "간사이 공항", flightNum: "TW320",
}), place };

test("간사이 연도 추론용 날짜는 일본 자정에 변경된다", () => {
    assert.equal(todayInJapan(new Date("2029-12-31T14:59:59Z")), "2029-12-31");
    assert.equal(todayInJapan(new Date("2029-12-31T15:00:00Z")), "2030-01-01");
});

for (const terminal of ["1", "2"] as const) {
    for (const picket of [false, true]) {
        test(`간사이 ${terminal}터미널 픽업 피켓 ${picket ? "구매" : "미구매"} 안내와 사진 순서`, () => {
            const steps = getStepKIX("픽업", pickup, "10인승", terminal, picket);
            assert.deepEqual(steps.map(step => step.title), [
                "인사말", "확정 정보", ...(picket ? ["입국장 사진", "미팅보드 사진"] : [`${terminal}터미널 미팅장소`]),
                "미팅 안내", "접수 안내", "90분 무료 대기",
            ]);
            assert.equal(steps[0].content, "안녕하세요, 신도트립입니다.\n01/01 (화) 간사이 픽업 확정 안내드립니다");
            const info = steps[1].content;
            assert.ok(info.includes("대표자명 : 가상고객 님"));
            assert.ok(info.includes("탑승인원 : 3명\n차량종류 : 10인승"));
            assert.ok(info.includes("2030/1/1 (화)\n항공편명 : TW305, 18:05"));
            assert.ok(info.includes(`간사이 공항 (${terminal}) 터미널 ${picket ? "입국장" : "지정장소"}`));
            assert.ok(info.includes(`도착장소 : 가상호텔\n( ${place.url} )`));
            const photos = steps.filter(step => step.type === "image");
            assert.deepEqual(photos.map(p => p.content), [
                ...(picket ? ["/car/kix-arrivals.jpeg", "/car/kix-board.png"] : [`/car/kix-t${terminal}.jpeg`]),
                "/car/kix-wait.jpeg",
            ]);
            assert.ok(photos.every(p => p.copyImage && existsSync("public" + p.content)));
            const guide = steps[steps.length - 3].content;
            assert.ok(guide.includes(picket ? "(대표자명) 미팅보드" : "카톡으로 연락주시면"));
            assert.ok(!guide.includes(input.bookerName));
            assert.ok(guide.includes("최대 약 10분"));
            const cells = formatCarRow(pickup, "간사이", "픽업", "10인승", terminal, picket).split("\t");
            assert.equal(cells[6], picket ? input.bookerName : "-");
            const start = picket
                ? `간사이 (${terminal}) 터미널`
                : terminal === "1" ? "간사이 (1) 터미널 1층 지정 미팅장소" : "간사이 (2) 터미널 지정 미팅장소";
            assert.deepEqual(cells.slice(8, 10), [start, place.name]);
        });
    }
    test(`간사이 ${terminal}터미널 샌딩은 숙소 출발, 20분 대기, 접수 순서`, () => {
        const steps = getStepKIX("샌딩", sending, "7인승", terminal, true);
        assert.deepEqual(steps.map(s => s.title), ["인사말", "확정 정보", "20분 무료 대기", "접수 안내"]);
        assert.equal(steps[0].content, "안녕하세요, 신도트립입니다.\n01/01 (화) 간사이 샌딩 확정 안내드립니다");
        assert.ok(steps[1].content.includes("차량종류 : 7인승 1대"));
        assert.ok(steps[1].content.includes(`미팅시간 : 2030/1/1 (화), 18:05\n미팅장소 : ${hotel} 숙소앞\n도착장소 : 간사이 공항 (${terminal}) 터미널 (TW320)`));
        assert.ok(steps[1].content.includes("승차하셔야"));
        assert.match(steps[2].content, /20분간 무료 대기.*30분당 JPY 2,000/);
        assert.equal(steps[3].content, "예약 건은 정상적으로 접수 되었습니다.");
        for (const picket of [false, true]) {
            const cells = formatCarRow(sending, "간사이", "샌딩", "7인승", terminal, picket).split("\t");
            assert.deepEqual(cells.slice(5, 10), ["TW320", "-", "3", place.name, `간사이 (${terminal}) 터미널`]);
        }
    });
}

test("간사이 샌딩 장소 조회 실패 및 항공편 누락 시 원문 유지", () => {
    const data = { ...sending, flightNum: "", place: undefined };
    const info = getStepKIX("샌딩", data, "5인승", "2", false)[1].content;
    assert.ok(info.includes("5인승 1대"));
    assert.ok(info.includes(`${hotel} 숙소앞\n도착장소 : 간사이 공항 (2) 터미널\n`));
});
