import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { getStepDAD } from "../constants/dad";
import type { CheckResult } from "../types/check";
import { copyCarStep, initialProgress, type CopyProgress } from "../utils/carCopy";
import { copyImageToClipboard } from "../utils/clipboard";

const booking: CheckResult = {
    arrivalDate: "1/3 (일)", fullDate: "2027-01-03", arrivalTime: "14:00", flightNum: "TEST01",
    meetingDate: "1/3 (일)", meetingTime: "12:00", bookerName: "가상예약자",
    passengerCount: 1, passengers: [{ name: "TEST/ONLY", birth: "1990-01-01" }],
    passengerDisplay: "1명", flightWarning: null, birthWarning: null, isMidnight: false,
};

test("다낭 출국 보안 옵션에 따라 사진 1, 이용 방법, 접수 안내만 변경", () => {
    const basic = getStepDAD("출국", "다낭", booking, false);
    const security = getStepDAD("출국", "다낭", booking, false, true);
    assert.deepEqual(basic, getStepDAD("출국", "다낭", booking, true, false));
    for (const [steps, included] of [[basic, false], [security, true]] as const) {
        assert.equal(steps.length, 8);
        assert.deepEqual(steps.filter(s => s.type === "image").map(s => s.content), [
            included ? "/dad/dad_d_1_security.png" : "/dad/dad_d_1.png", "/dad/dad_d_2.png",
        ]);
        const image = readFileSync("public" + steps[2].content);
        assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1000, 1300]);
        assert.match(steps[4].content, /빠른 출국 심사/);
        assert.equal(steps[4].content.includes("빠른 보안 검색"), included);
        assert.ok(steps[7].content.includes(included ? "서비스 포함으로" : "서비스 불포함으로"));
        for (const i of [2, 4, 7]) assert.ok(steps[i].title.includes(included ? "보안 O" : "보안 X"));
        for (const i of [0, 1, 3, 5, 6]) assert.deepEqual(steps[i], basic[i]);
    }
});

test("다낭 입국 VIP와 일반 안내는 출국 보안 옵션에 영향받지 않는다", () => {
    for (const vip of [true, false]) {
        assert.deepEqual(getStepDAD("입국", "다낭", booking, vip, true), getStepDAD("입국", "다낭", booking, vip));
    }
});

test("다낭 보안 사진은 실제 write 완료 전이나 재복사 실패 시 체크하지 않는다", async () => {
    const src = getStepDAD("출국", "다낭", booking, false, true)[2].content;
    let state: CopyProgress = initialProgress;
    let finish!: () => void;
    const write = new Promise<void>(resolve => { finish = resolve; });
    const globals = {
        navigator: { clipboard: { write: async () => write } },
        ClipboardItem: class { constructor(data: Record<string, Promise<Blob>>) { void data["image/png"]; } },
        Image: class { naturalWidth = 1000; naturalHeight = 1300; async decode() {} },
        document: { createElement: () => ({
            getContext: () => ({ drawImage() {} }),
            toBlob: (done: (blob: Blob) => void) => done(new Blob()),
        }) },
    };
    const original = Object.getOwnPropertyDescriptors(globalThis);
    try {
        for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { configurable: true, value });
        const copy = () => copyCarStep(state, 2, () => copyImageToClipboard(src), next => { state = next; });
        const pending = copy();
        await new Promise(resolve => setImmediate(resolve));
        assert.equal(state.pending, 2);
        assert.equal(state.completed.size, 0);
        finish();
        assert.equal(await pending, true);
        assert.deepEqual([...state.completed], [2]);
        globals.navigator.clipboard.write = async () => { throw new Error("NotAllowedError"); };
        assert.equal(await copy(), false);
        assert.equal(state.completed.size, 0);
        assert.equal(state.pending, null);
    } finally {
        for (const key of Object.keys(globals)) {
            if (original[key]) Object.defineProperty(globalThis, key, original[key]);
            else Reflect.deleteProperty(globalThis, key);
        }
    }
});
