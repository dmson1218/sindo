import { strict as assert } from "node:assert";
import { test } from "node:test";
import { FlightSchedule } from "../constants/flights";
import { checkResponse } from "../utils/aiResponse";
import { birthWarning, formatBirth } from "../utils/birth";
import { flightWarning } from "../utils/bookingValidation";
import { todayInVietnam, weekday } from "../utils/vietnamDate";

const flight = { flightNum: "VN441", arrivalTime: "09:20", fullDate: "2026-01-01" };
const schedule: FlightSchedule = {
    ...flight, origin: "인천", region: "나트랑", days: [4],
    startDate: "2026-01-01", endDate: "2026-01-08",
};

test("다섯 지역 입국 시간표와 선택 지역 변경", () => {
    assert.deepEqual(new Set(FlightSchedule.map(s => s.region)),
        new Set(["나트랑", "다낭", "호치민", "하노이", "푸꾸옥"]));
    assert.equal(flightWarning(flight, "나트랑", "입국"), null);
    assert.match(flightWarning(flight, "다낭", "입국") ?? "", /다낭.*나트랑/);
    assert.equal(flightWarning({ ...flight, flightNum: "KE457", arrivalTime: "14:15" }, "다낭", "입국"), null);
});

test("미등록 편명, 도착 시각 불일치, 출국편 확인 안내 구분", () => {
    assert.match(flightWarning({ ...flight, flightNum: "XX999" }, "나트랑", "입국") ?? "", /없는 항공편/);
    assert.match(flightWarning({ ...flight, arrivalTime: "09:21" }, "나트랑", "입국") ?? "", /도착 시간/);
    assert.match(flightWarning(flight, "다낭", "출국") ?? "", /출국편/);
});

test("운항 기간 양 끝 포함 및 요일 검증", () => {
    const check = (fullDate: string) => flightWarning({ ...flight, fullDate }, "나트랑", "입국", [schedule]);
    assert.equal(check("2026-01-01"), null);
    assert.equal(check("2026-01-08"), null);
    assert.match(check("2025-12-25") ?? "", /기간/);
    assert.match(check("2026-01-15") ?? "", /기간/);
    assert.match(check("2026-01-02") ?? "", /요일/);
});

test("같은 편명의 지역별, 기간별 운항 조건을 섞지 않는다", () => {
    const rows: FlightSchedule[] = [
        { ...schedule, region: "다낭" },
        { ...schedule, startDate: "2026-01-02" },
        { ...schedule, arrivalTime: "10:00" },
    ];
    assert.match(flightWarning(flight, "나트랑", "입국", rows) ?? "", /시간/);
    assert.equal(flightWarning(flight, "나트랑", "입국", [...rows, schedule]), null);
});

test("베트남 자정과 연도 전환은 서버 및 브라우저 시간대와 무관하다", () => {
    assert.equal(todayInVietnam(new Date("2025-12-31T16:59:59Z")), "2025-12-31");
    assert.equal(todayInVietnam(new Date("2025-12-31T17:00:00Z")), "2026-01-01");
    assert.equal(weekday("2026-01-01"), 4);
});

test("승객별 확인 사유를 구분하고 미확정 연도를 시트용 날짜로 만들지 않는다", () => {
    const { passengers } = checkResponse.parse({
        ...flight, passengers: ["000229", "290101", "30-01-01", "29990101"].map(birth => ({ name: "TEST", birth })),
    });
    assert.equal(passengers[0].birth, "29-02-2000");
    assert.equal(passengers[1].birth, "290101");
    assert.equal(passengers[2].birth, "300101");
    assert.equal(passengers[3].birthIssue, "future");
    assert.match(birthWarning(passengers) ?? "", /^2번 출생연도.*3번 출생연도.*4번 미래/);
    assert.equal(birthWarning([passengers[0]]), null);
});

test("현재 날짜와 이용일 중 이른 날까지 출생 허용", () => {
    const date = { iso: "2024-02-29", digits: "20240229" };
    assert.deepEqual(formatBirth(date, date.iso, date.iso), { birth: "29-02-2024" });
    assert.equal(formatBirth(date, "2024-02-28", date.iso).birthIssue, "future");
    assert.equal(formatBirth(date, date.iso, "2024-02-28").birthIssue, "afterTravel");
    assert.equal(formatBirth({ ...date, digits: "240229" }, "2024-02-28", date.iso).birthIssue, "ambiguous");
});
