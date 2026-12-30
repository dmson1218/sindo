import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { getStepHND } from "../constants/car/tokyo";
import { carResponseFor } from "../utils/aiResponse";
import { formatCarRow } from "../utils/car";

const hotel = "가상호텔 [テストホテル]";
const input = {
    fullDate: "2030-01-01", arrivalTime: "18:05", flightNum: "ZZ305",
    bookerName: "가상고객", passengerCount: 3, dropoffLocation: hotel,
};
const pickup = carResponseFor("픽업").parse(input);
const sending = carResponseFor("샌딩").parse({
    ...input, departureLocation: hotel, dropoffLocation: "하네다 공항",
});

for (const [terminal, picket, file] of [
    ["2", false, "hnd-t2.jpg"], ["2", true, null],
    ["3", false, "hnd-t3.jpg"], ["3", true, "hnd-t3-picket.png"],
] as const) {
    test(`하네다 T${terminal} 픽업 피켓 ${picket ? "구매" : "미구매"} 사진 순서와 배차표`, () => {
        const [greeting, ...steps] = getStepHND("픽업", pickup, "7인승", terminal, picket);
        assert.deepEqual(greeting, {
            type: "text",
            title: "인사말",
            content: "안녕하세요, 신도트립입니다.\n01/01 (화) 하네다 픽업 확정 안내드립니다",
        });
        assert.deepEqual(steps.map(s => s.type), file ? ["text", "image", "text", "text", "image"] : ["text", "text", "text", "image"]);
        assert.deepEqual(steps.filter(s => s.type === "text").map(s => s.title), ["확정 정보", "미팅 안내", "접수 안내"]);
        assert.ok(steps[0].content.includes(`미팅장소 : 하네다 공항 (${terminal}) 터미널 ${picket ? "입국장" : "지정장소"}`));
        assert.equal(steps.at(-3)?.content.includes("(대표자명) 미팅보드"), picket);
        if (file) {
            const image = steps[1];
            assert.ok(image.type === "image" && image.copyImage);
            assert.equal(image.content, "/car/" + file);
            assert.ok(existsSync("public" + image.content));
        }
        const wait = steps.at(-1);
        assert.ok(wait?.type === "image" && wait.copyImage);
        assert.equal(wait.content, "/car/kix-wait.jpeg");
        assert.ok(existsSync("public" + wait.content));
        const cells = formatCarRow(pickup, "하네다", "픽업", "7인승", terminal, picket).split("\t");
        assert.equal(cells.length, 11);
        assert.equal(cells[2], "하네다 픽업");
        assert.equal(cells[6], picket ? input.bookerName : "-");
        assert.equal(cells[8], `하네다 (${terminal}) 터미널${picket ? "" : " 지정 미팅장소"}`);
        assert.equal(cells[9], hotel);
    });
}

for (const terminal of ["2", "3"] as const) {
    test(`하네다 T${terminal} 샌딩은 선택 터미널에서 하차하고 나리타 셔틀 안내를 제외한다`, () => {
        const [greeting, ...steps] = getStepHND("샌딩", sending, "10인승", terminal, false);
        assert.deepEqual(greeting, {
            type: "text",
            title: "인사말",
            content: "안녕하세요, 신도트립입니다.\n01/01 (화) 하네다 샌딩 확정 안내드립니다",
        });
        assert.deepEqual(steps.map(s => s.title), ["확정 정보", "20분 무료 대기", "미팅 안내", "접수 안내"]);
        assert.match(steps[1].content, /20분간 무료 대기.*30분당 JPY 2,000/);
        assert.ok(steps[0].content.includes(`미팅장소 : ${hotel} 숙소 앞`));
        assert.ok(steps[0].content.includes(`도착장소 : 하네다 공항 (${terminal}) 터미널 (ZZ305)`));
        assert.ok(steps.every(s => s.type === "text" && !s.content.includes("셔틀")));
        const cells = formatCarRow(sending, "하네다", "샌딩", "10인승", terminal, true).split("\t");
        assert.equal(cells.length, 11);
        assert.equal(cells[2], "하네다 샌딩");
        assert.equal(cells[6], "-");
        assert.deepEqual(cells.slice(8, 10), [hotel, `하네다 (${terminal}) 터미널`]);
    });
}

test("하네다 배차표는 1터미널을 허용하지 않는다", () => {
    assert.throws(() => formatCarRow(pickup, "하네다", "픽업", "5인승", "1"), /터미널/);
});
