import { z } from "zod";
import type { ParsedData } from "../types/check";
import type { CarResult } from "./car";

const flight = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{2}\d{3,4}$/);
const schedule = z.object({
    fullDate: z.iso.date(),
    arrivalTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
});
const text = z.string().trim().regex(/^[^\t\r\n]*$/);
const optionalText = text.nullish().transform(value => value ?? "");

const birth = z.string().trim()
    .regex(/^(?:\d{2}|\d{4})([-./]?)\d{2}\1\d{2}$/)
    .transform(value => {
        const digits = value.replace(/[-./]/g, "");
        const year = digits.slice(0, -4);
        // 기존 두 자리 연도 기준을 유지한다.
        const yyyy = year.length === 4 ? year : (Number(year) > 30 ? "19" : "20") + year;
        return `${yyyy}-${digits.slice(-4, -2)}-${digits.slice(-2)}`;
    })
    .pipe(z.iso.date())
    .transform(value => value.split("-").reverse().join("-"));

function displayDate(date: Date): string {
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    return `${date.getUTCMonth() + 1}/${date.getUTCDate()} (${days[date.getUTCDay()]})`;
}

export const checkResponse = schedule.extend({
    flightNum: flight,
    bookerName: optionalText,
    passengers: z.array(z.object({
        name: text.min(1).toUpperCase(),
        birth,
        kor: optionalText,
    })).min(1),
}).transform((data): ParsedData => {
    const { fullDate, arrivalTime, flightNum, passengers } = data;
    // 현지 시각을 서버 시간대로 변환하지 않고 달력 기준으로 두 시간을 뺀다.
    const arrival = new Date(`${fullDate}T${arrivalTime}:00Z`);
    const meeting = new Date(arrival.getTime() - 2 * 60 * 60 * 1000);
    const count = passengers.length;
    return {
        fullDate, arrivalTime, flightNum,
        arrivalDate: displayDate(arrival),
        meetingDate: displayDate(meeting),
        meetingTime: meeting.toISOString().slice(11, 16),
        bookerName: data.bookerName || passengers[0].name,
        passengerCount: count,
        passengers: passengers.map(({ name, birth }) => ({ name, birth })),
        passengerDisplay: `${count}명 (${passengers[0].kor || "고객"}님${count > 1 ? ` 외 ${count - 1}명` : ""})`,
    };
});

export const carResponse = schedule.extend({
    // 샌딩 예약은 항공편이 없을 수 있다.
    flightNum: optionalText.pipe(z.union([z.literal(""), flight])),
    passengerCount: z.int().positive(),
    bookerName: optionalText,
    bookerEngName: optionalText,
    dropoffLocation: z.string().trim().nullish()
        .transform(value => (value ?? "").replace(/[\t\r\n]+/g, " ")),
    luggageInfo: optionalText,
}).transform((data): CarResult => ({
    ...data,
    arrivalDate: displayDate(new Date(data.fullDate)),
    bookerName: data.bookerName || "예약자",
    bookerEngName: data.bookerEngName || "BOOKER",
    passengerDisplay: `${data.passengerCount}명`,
}));

export async function validatedResponse(
    schema: z.ZodType<ParsedData | CarResult>,
    generate: () => Promise<string>,
): Promise<Response> {
    try {
        const raw: unknown = JSON.parse(await generate());
        const result = schema.safeParse(raw);
        if (result.success) {
            return Response.json(result.data, { headers: { "Cache-Control": "no-store" } });
        }
    } catch {
        // SDK 및 파싱 오류에는 예약 원문이나 인증 정보가 포함될 수 있다.
    }
    return Response.json({ error: "분석 실패" }, { status: 502, headers: { "Cache-Control": "no-store" } });
}
