import { z } from "zod";

export const birth = z.string().trim()
    .regex(/^(?:\d{2}|\d{4})([-./]?)\d{2}\1\d{2}$/)
    .transform(value => {
        const digits = value.replace(/[-./]/g, "");
        const year = digits.slice(0, -4);
        // 기존 두 자리 연도 기준을 유지한다.
        const yyyy = year.length === 4 ? year : (Number(year) > 30 ? "19" : "20") + year;
        return { digits, iso: `${yyyy}-${digits.slice(-4, -2)}-${digits.slice(-2)}` };
    })
    .pipe(z.object({ digits: z.string(), iso: z.iso.date() }));

type Person = { name: string; kor: string; birth: z.output<typeof birth> };
type Issue = "sourceMismatch" | "sourceUnclear" | undefined;

// 긴 숫자, 전화번호 조각, 영숫자 예약 코드 안에서 부분 일치하지 않도록 한다.
const datePattern = /(?<![a-z0-9])(?<!\d-)(?:\d{8}|\d{6}|(\d{4}|\d{2})([-./])\s*(\d{1,2})\2\s*(\d{1,2})|(\d{4}|\d{2})년\s*(\d{1,2})월\s*(\d{1,2})일?)(?![a-z0-9]|-\d)/gi;
const otherField = /(?:예약|주문|운송장|여권|연락처|전화|휴대폰|항공편|입국|출국|도착|출발|이용|탑승|미팅|여행|체크인|체크아웃|flight|booking|tel|phone|passport|arrival|departure)\s*(?:일자?|날짜|번호|편명|no\.?)?\s*[:：#=-]?\s*$/i;
const birthField = /(?:생년월일|생일|생년|출생일|주민번호\s*앞자리|dob|date of birth)\s*[:：=-]?\s*$/i;

function normalizeName(value: string) {
    return value.toUpperCase().replace(/[^A-Z가-힣]/g, "");
}

function extractBirths(message: string, travelDate: string) {
    const candidates: { iso: string; context: string }[] = [];
    const matches = [...message.matchAll(datePattern)];
    let previous = 0;
    for (const [i, match] of matches.entries()) {
        const prefix = message.slice(previous, match.index);
        previous = match.index + match[0].length;
        if (otherField.test(prefix)) continue;

        const year = match[1] || match[5];
        const digits = year
            ? year + (match[3] || match[6]).padStart(2, "0") + (match[4] || match[7]).padStart(2, "0")
            : match[0];
        const parsed = birth.safeParse(digits);
        if (!parsed.success) continue;
        const { iso } = parsed.data;
        if (iso === travelDate && !birthField.test(prefix)) continue;
        // 한 항목에 날짜가 하나면 뒤에 적힌 이름도 같은 승객으로 연결한다.
        const boundary = /[\r\n,;|]/;
        const before = prefix.split(boundary).pop() ?? "";
        const suffix = message.slice(previous, matches[i + 1]?.index);
        const single = (i === 0 || boundary.test(prefix))
            && (i === matches.length - 1 || boundary.test(suffix));
        const context = single ? before + suffix.split(boundary)[0] : before;
        candidates.push({ iso, context: normalizeName(context) });
    }
    return candidates;
}

export function compareBirths(message: string, passengers: Person[], travelDate: string): Issue[] {
    const candidates = extractBirths(message, travelDate);
    const names = passengers.map(p => [normalizeName(p.name), normalizeName(p.kor)].filter(Boolean));

    // 이름으로 연결된 날짜를 먼저 배정한다. 동일한 생일도 원문 한 건당 한 명만 인정한다.
    const assigned = new Map<number, string>();
    const remaining: string[] = [];
    for (const { iso, context } of candidates) {
        const matches = names.flatMap((aliases, i) => aliases.some(n => context.includes(n)) ? [i] : []);
        if (matches.length === 1) {
            const index = matches[0];
            if (assigned.has(index)) return passengers.map(() => "sourceUnclear");
            assigned.set(index, iso);
        } else {
            remaining.push(iso);
        }
    }

    // 이름이 없는 목록은 개수가 맞을 때만 입력 순서대로 대조한다.
    const complete = candidates.length === passengers.length;
    let next = 0;
    return passengers.map((passenger, index) => {
        const source = assigned.get(index) ?? (complete ? remaining[next++] : undefined);
        if (!source || candidates.length > passengers.length) return "sourceUnclear";
        return source === passenger.birth.iso ? undefined : "sourceMismatch";
    });
}
