import { FlightSchedule } from "../constants/flights";
import type { ParsedData, ProductMode, Region } from "../types/check";
import { weekday } from "./vietnamDate";

export function flightWarning(
    { flightNum, fullDate, arrivalTime }: Pick<ParsedData, "flightNum" | "fullDate" | "arrivalTime">,
    region: Region,
    mode: ProductMode,
    schedules: readonly FlightSchedule[] = FlightSchedule,
): string | null {
    if (mode === "출국") return "출국편은 등록된 시간표가 없습니다. 항공권에서 출발 공항과 시간을 확인하세요.";
    const flights = schedules.filter(s => s.flightNum === flightNum);
    if (!flights.length) return "시간표에 없는 항공편입니다. 항공권을 확인하세요.";

    const local = flights.filter(s => s.region === region);
    if (!local.length) {
        const destinations = [...new Set(flights.map(s => s.region))].join(", ");
        return `선택한 지역은 ${region}이고 등록된 도착지는 ${destinations}입니다. 지역과 편명을 확인하세요.`;
    }
    // 날짜는 YYYY-MM-DD 형식으로 비교하고 양쪽 경계일을 포함한다.
    const active = local.filter(s => (!s.startDate || fullDate >= s.startDate)
        && (!s.endDate || fullDate <= s.endDate));
    if (!active.length) return "등록된 운항 기간을 벗어났습니다. 이용일을 확인하세요.";
    const day = weekday(fullDate);
    const operating = active.filter(s => !s.days || s.days.includes(day));
    if (!operating.length) return "등록된 운항 요일과 다릅니다. 이용일을 확인하세요.";
    return operating.some(s => s.arrivalTime === arrivalTime)
        ? null : "등록된 도착 시간과 다릅니다. 현지 시간을 확인하세요.";
}
