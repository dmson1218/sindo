import type { Passenger } from "../types/check";

export function formatBirth(
    birth: { iso: string; digits: string },
    today: string,
    travelDate: string,
): Pick<Passenger, "birth" | "birthIssue"> {
    const { iso, digits } = birth;
    if (iso > today || iso > travelDate) {
        // 원문에 없는 세기를 임의로 확정하지 않는다.
        if (digits.length === 6) return { birth: digits, birthIssue: "ambiguous" };
        return { birth: digits, birthIssue: iso > today ? "future" : "afterTravel" };
    }
    return { birth: iso.split("-").reverse().join("-") };
}

const reasons = {
    ambiguous: "출생연도 확인 필요",
    future: "미래 생년월일",
    afterTravel: "이용일 이후 출생",
    sourceMismatch: "원문과 생년월일 불일치",
    sourceUnclear: "원문에서 생년월일 확인 필요",
};

export function birthWarning(passengers: Passenger[]) {
    const issues = passengers.flatMap(({ birthIssue }, i) =>
        birthIssue ? [`${i + 1}번 ${reasons[birthIssue]}`] : []);
    return issues.length
        ? `${issues.join(", ")}. 생년월일을 8자리(YYYYMMDD)로 확인해 다시 분석한 후 시트에 복사하세요.`
        : null;
}
