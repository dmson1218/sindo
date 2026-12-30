import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { getStepNRT } from "../constants/car/tokyo";
import { carResponseFor } from "../utils/aiResponse";
import { formatCarRow } from "../utils/car";

const hotel = "가상호텔 [テストホテル]";
const input = {
    fullDate: "2030-01-01", arrivalTime: "18:05", flightNum: "ZZ305",
    bookerName: "가상고객", passengerCount: 3, dropoffLocation: hotel,
};
const place = { name: "가상호텔", address: "테스트", url: "https://example.com/hotel" };
const pickup = { ...carResponseFor("픽업").parse(input), place };
const sending = { ...carResponseFor("샌딩").parse({
    ...input, departureLocation: hotel, dropoffLocation: "나리타 공항",
}), place };

function expectedGreeting(mode: "픽업" | "샌딩") {
    return {
        type: "text",
        title: "인사말",
        content: `안녕하세요, 신도트립입니다.\n01/01 (화) 나리타 ${mode} 확정 안내드립니다`,
    };
}

for (const [terminal, wing, file] of [
    ["1", "남쪽", "t1-south.jpeg"], ["1", "북쪽", "t1-north.jpeg"],
    ["2", "남쪽", "t2.png"], ["3", "남쪽", "t3.png"],
] as const) {
    test(`나리타 피켓 미구매 ${file} 동선 및 실제 탑승 터미널`, () => {
        const [greeting, ...steps] = getStepNRT("픽업", pickup, "10인승", terminal, false, wing);
        assert.deepEqual(greeting, expectedGreeting("픽업"));
        const stop = terminal === "3" ? "2" : terminal;
        const [info, image, guide, receipt] = steps;
        assert.deepEqual(steps.map(s => s.type), ["text", "image", "text", "text", "image"]);
        assert.ok(info.content.startsWith("[나리타 공항 픽업 확정 안내]"));
        assert.ok(info.content.includes(`미팅장소 : 나리타 공항 (${stop}) 터미널`));
        assert.equal(info.content.includes("★3터미널에서 셔틀을 이용하여 2터미널로 이동★"), terminal === "3");
        assert.ok(info.content.includes(`도착장소 : ${place.name}\n${place.url}`));
        assert.equal(image.content, "/car/nrt-" + file);
        assert.ok(image.type === "image" && image.copyImage && existsSync("public" + image.content));
        assert.ok(guide.content.includes("본 카톡으로 연락주시면"));
        assert.ok(receipt.content.includes("정상 접수"));
        const wait = steps.at(-1);
        assert.ok(wait?.type === "image" && wait.copyImage);
        assert.equal(wait.content, "/car/kix-wait.jpeg");
        assert.ok(existsSync("public" + wait.content));
        const cells = formatCarRow(pickup, "나리타", "픽업", "10인승", terminal, false).split("\t");
        assert.equal(cells.length, 11);
        assert.equal(cells[6], "-");
        assert.equal(cells[8], terminal === "3"
            ? '"나리타 (2) 터미널 지정 미팅장소\n[ 3터미널 셔틀탑승 > 2터미널로 이동 ]"'
            : `나리타 (${stop}) 터미널 지정 미팅장소`);
        assert.equal(cells[9], place.name);
    });
}

for (const terminal of ["1", "2", "3"] as const) {
    test(`나리타 ${terminal}터미널 피켓 구매는 도착 터미널에서 미팅보드 및 대기 안내 제공`, () => {
        const [greeting, ...steps] = getStepNRT("픽업", pickup, "5인승", terminal, true, "북쪽");
        assert.deepEqual(greeting, expectedGreeting("픽업"));
        assert.deepEqual(steps.map(s => s.title), ["확정 정보", "미팅 안내", "접수 안내", "90분 무료 대기"]);
        assert.ok(steps[0].content.includes(`나리타 공항 (${terminal}) 터미널`));
        if (terminal === "3") assert.ok(steps[0].content.includes("터미널 입국장"));
        assert.ok(!steps[0].content.includes("셔틀"));
        assert.ok(steps[1].content.includes("(대표자명) 미팅보드"));
        const wait = steps.at(-1);
        assert.ok(wait?.type === "image" && wait.copyImage);
        assert.equal(wait.content, "/car/kix-wait.jpeg");
        assert.ok(existsSync("public" + wait.content));
        const cells = formatCarRow(pickup, "나리타", "픽업", "5인승", terminal, true).split("\t");
        assert.equal(cells[6], input.bookerName);
        assert.equal(cells[8], `나리타 (${terminal}) 터미널`);
    });

    test(`나리타 ${terminal}터미널 샌딩은 숙소 출발과 하차 후 셔틀 방향을 구분`, () => {
        const [greeting, ...steps] = getStepNRT("샌딩", sending, "7인승", terminal, true, "남쪽");
        assert.deepEqual(greeting, expectedGreeting("샌딩"));
        const stop = terminal === "3" ? "2" : terminal;
        assert.deepEqual(steps.map(s => s.title), ["확정 정보", "20분 무료 대기", "미팅 안내", "접수 안내"]);
        assert.match(steps[1].content, /20분간 무료 대기.*30분당 JPY 2,000/);
        const info = steps[0].content;
        assert.ok(info.includes(`미팅장소 : ${hotel} 숙소 앞\n도착장소 : 나리타 공항 (${stop}) 터미널 (ZZ305)`));
        assert.equal(info.includes("[ 2터미널 셔틀탑승 > 3터미널로 이동 ]"), terminal === "3");
        assert.ok(steps[2].content.includes("요청하신 미팅장소"));
        const cells = formatCarRow(sending, "나리타", "샌딩", "7인승", terminal, true).split("\t");
        assert.equal(cells[6], "-");
        assert.equal(cells[8], place.name);
        assert.equal(cells[9], `나리타 (${stop}) 터미널`);
    });
}
