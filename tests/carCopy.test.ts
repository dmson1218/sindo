import { strict as assert } from "node:assert";
import { test } from "node:test";
import { copyCarStep, initialProgress, type CopyProgress } from "../utils/carCopy";

test("뒤 문구를 먼저 복사해도 건너뛴 사진은 완료되지 않는다", async () => {
    let state = initialProgress;
    const update = (next: CopyProgress) => { state = next; };
    await copyCarStep(state, 0, async () => true, update);
    await copyCarStep(state, 2, async () => true, update);
    assert.deepEqual([...state.completed], [0, 2]);
    assert.equal(state.next, 3);
});

test("긴 사진을 처음 또는 다시 복사할 때 쓰기가 끝나야 체크한다", async () => {
    let state = initialProgress;
    const update = (next: CopyProgress) => { state = next; };
    for (const success of [true, true, false]) {
        let finish!: (result: boolean) => void;
        const writing = new Promise<boolean>(resolve => { finish = resolve; });
        const result = copyCarStep(state, 1, () => writing, update);
        await Promise.resolve();
        assert.equal(state.pending, 1);
        assert.equal(state.completed.has(1), false);
        finish(success);
        assert.equal(await result, success);
        assert.equal(state.pending, null);
        assert.equal(state.completed.has(1), success);
        assert.equal(state.next, success ? 2 : 1);
    }
});

test("클립보드 권한 거부 시 체크 없이 대기를 해제한다", async () => {
    let state = initialProgress;
    const success = await copyCarStep(state, 1, async () => {
        throw new Error("NotAllowedError");
    }, next => { state = next; });
    assert.equal(success, false);
    assert.equal(state.pending, null);
    assert.equal(state.completed.size, 0);
});
