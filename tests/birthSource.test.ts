import { strict as assert } from "node:assert";
import { test } from "node:test";
import { checkResponseFor, validatedResponse } from "../utils/aiResponse";
import { birthWarning } from "../utils/birth";

const one = { name: "TEST/ONE", kor: "가상일", birth: "950102" };
const two = { name: "TEST/TWO", kor: "가상이", birth: "20000229" };
const trip = { flightNum: "VN441", fullDate: "2030-01-01", arrivalTime: "09:20" };

function compare(message: string, passengers = [one]) {
    const result = checkResponseFor(message).parse({ ...trip, passengers });
    return result.passengers.map(p => p.birthIssue);
}

test("원문 날짜의 자릿수와 구분자를 정규화해 대조한다", () => {
    for (const text of ["950102", "19950102", "1995-01-02", "95.1.2", "1995/1/02", "1995년 1월 2일"]) {
        assert.deepEqual(compare("가상일 생년월일 " + text), [undefined]);
    }
    assert.deepEqual(compare("TEST TWO DOB 000229", [two]), [undefined]);
    assert.deepEqual(compare("생년월일 19050102", [{ ...one, birth: "050102" }]), ["sourceMismatch"]);
});

test("달력상 유효하지만 원문과 다른 생일은 경고하고 원문을 응답에 추가하지 않는다", async () => {
    const schema = checkResponseFor("가상일 TEST ONE 950101, 가상이 TEST TWO 000229");
    const response = await validatedResponse(schema, async () => JSON.stringify({ ...trip, passengers: [one, two] }));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.passengers[0].birthIssue, "sourceMismatch");
    assert.equal(result.passengers[1].birthIssue, undefined);
    assert.match(birthWarning(result.passengers) ?? "", /^1번 원문과 생년월일 불일치/);
    assert.equal(JSON.stringify(result).includes("950101"), false);
});

test("영문·한글 이름별로 연결해 순서 변경은 허용하고 생일 맞바꿈은 감지한다", () => {
    for (const text of [
        "TEST ONE 950102, TEST TWO 20000229",
        "가상일 950102\n가상이 000229",
        "950102 TEST ONE\n2000.02.29 TEST TWO",
        "950102 TEST ONE, 000229 TEST TWO",
    ]) {
        assert.deepEqual(compare(text, [two, one]), [undefined, undefined]);
        assert.deepEqual(compare(text, [{ ...one, birth: two.birth }, { ...two, birth: one.birth }]),
            ["sourceMismatch", "sourceMismatch"]);
    }
});

test("동일한 생일도 승객 수만큼 원문에 있어야 한다", () => {
    const same = [one, { ...two, birth: one.birth }];
    assert.deepEqual(compare("가상일 950102 가상이 950102", same), [undefined, undefined]);
    assert.deepEqual(compare("가상일 950102", same), [undefined, "sourceUnclear"]);
    assert.deepEqual(compare("생년월일 950102, 000229", [one, two]), [undefined, undefined]);
    assert.deepEqual(compare("생년월일 950102, 000229"), ["sourceUnclear"]);
});

test("이용일·예약번호·연락처·여권번호를 생년월일 근거로 사용하지 않는다", () => {
    const details = "2030-01-01 VN441 예약번호 950102 전화 010-9501-0200 여권번호 A950102 1234950102123";
    assert.deepEqual(compare(details), ["sourceUnclear"]);
    assert.deepEqual(compare(details + "\n가상일 950102"), [undefined]);
    assert.deepEqual(compare("도착일 950102"), ["sourceUnclear"]);
    assert.deepEqual(compare("가상일 생년월일 950230"), ["sourceUnclear"]);
    assert.deepEqual(compare("가상일 생년월일 누락"), ["sourceUnclear"]);
});

test("기존 미래 날짜와 연도 경고를 유지하고 8자리 재입력으로 해제한다", () => {
    assert.deepEqual(compare("가상일 290101", [{ ...one, birth: "290101" }]), ["ambiguous"]);
    assert.deepEqual(compare("가상일 19290101", [{ ...one, birth: "19290101" }]), [undefined]);
    assert.deepEqual(compare("가상일 19950102", [{ ...one, birth: "29990101" }]), ["future"]);
});
