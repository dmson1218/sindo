export interface CarPlace {
    name: string;
    address: string;
    url: string;
}

export interface CarResult {
    place?: CarPlace;
    bookerName: string;
    bookerEngName: string;
    passengerCount: number;
    passengerDisplay: string;
    arrivalDate: string;
    arrivalTime: string;
    flightNum: string;
    luggageInfo: string;
    dropoffLocation: string;
    fullDate: string;
}

const missingLocation = "장소 확인 필요";

export async function resolveCarPlace(
    result: CarResult,
    lookup: (query: string) => Promise<CarPlace | null>,
): Promise<CarResult> {
    if (result.dropoffLocation === missingLocation) return result;
    try {
        const place = await lookup(result.dropoffLocation);
        return place ? { ...result, place } : result;
    } catch {
        return result;
    }
}

function locationName(result: CarResult): string {
    return result.place?.name || result.dropoffLocation;
}

export function pickupDestination(result: CarResult): string {
    return result.place ? `${result.place.name}\n( ${result.place.url} )` : result.dropoffLocation;
}

export function meetingPoint(result: CarResult): string {
    const location = locationName(result);
    return location === missingLocation ? missingLocation : location + " 숙소 앞";
}

export function parseCarResult(data: unknown): CarResult {
    if (!data || typeof data !== "object" || !("passengerCount" in data)
        || typeof data.passengerCount !== "number" || !Number.isFinite(data.passengerCount)) {
        throw new Error("차량 분석 결과가 올바르지 않습니다.");
    }

    const fields: Record<string, unknown> = { ...data };
    function read(key: keyof CarResult): string {
        const value = fields[key] ?? "";
        if (typeof value !== "string") throw new Error("차량 정보 형식 오류");
        return value.trim();
    }

    return {
        bookerName: read("bookerName"),
        bookerEngName: read("bookerEngName"),
        passengerCount: data.passengerCount,
        passengerDisplay: read("passengerDisplay"),
        arrivalDate: read("arrivalDate"),
        arrivalTime: read("arrivalTime"),
        flightNum: read("flightNum"),
        luggageInfo: read("luggageInfo"),
        dropoffLocation: read("dropoffLocation").replace(/[\t\r\n]+/g, " ") || missingLocation,
        fullDate: read("fullDate"),
    };
}

// 대만 배차표는 A열의 번호와 M열 이후의 연락처·배차 정보를 제외하고 B:L만 복사한다.
function sheetCell(value: string | number): string {
    const text = String(value).replace(/[\t\r\n]+/g, " ").trim();
    // 원문이 수식으로 실행되거나 인용부호로 인해 다음 칸과 합쳐지지 않도록 한다.
    return /^[=+@"-]/.test(text) && text !== "-" ? "'" + text : text;
}

export function taiwanPickupGate(terminal: "1" | "2") {
    return terminal === "1" ? "19번 게이트" : "28번 게이트";
}

export type CarTerminal = "1" | "2" | "3";

export function naritaVehicleTerminal(terminal: CarTerminal, mode: "픽업" | "샌딩", picket: boolean) {
    return terminal === "3" && (mode === "샌딩" || !picket) ? "2" : terminal;
}

function formatTerminalRow(
    region: "대만" | "간사이" | "나리타" | "하네다",
    result: CarResult,
    mode: "픽업" | "샌딩",
    carType: string,
    terminal: CarTerminal,
    picket: boolean,
): string {
    const pickup = mode === "픽업";
    const taiwan = region === "대만";
    if ((region === "하네다" && terminal === "1") ||
        (terminal === "3" && region !== "나리타" && region !== "하네다")) {
        throw new Error("지원하지 않는 터미널입니다.");
    }
    const stop = region === "나리타" ? naritaVehicleTerminal(terminal, mode, picket) : terminal;
    const airport = taiwan ? `타오위안 국제공항 ${terminal}터미널` : `${region} (${stop}) 터미널`;
    const meeting = taiwan && terminal !== "3"
        ? taiwanPickupGate(terminal)
        : region === "간사이" && terminal === "1" ? "1층 지정 미팅장소" : "지정 미팅장소";
    const start = pickup && !picket ? `${airport} ${meeting}` : airport;
    const withPicket = pickup && picket;
    const hotel = locationName(result);
    const vehicle = carType === "SUV" ? "7인승" : carType === "밴" ? "9인승밴" : carType;
    const cells = [
        result.fullDate,
        result.bookerName,
        `${taiwan ? "타이베이" : region} ${mode}`,
        vehicle,
        result.arrivalTime,
        result.flightNum || "-",
        withPicket ? result.bookerName : "-",
        result.passengerCount,
        pickup ? start : hotel,
        pickup ? hotel : airport,
        result.luggageInfo || "-",
    ].map(sheetCell);
    if (region === "나리타" && pickup && terminal === "3" && !picket) {
        // 입력값 정리 후 고정 안내만 추가하고, 출발장소 전체를 TSV 한 셀로 묶는다.
        cells[8] = `"${cells[8]}\n[ 3터미널 셔틀탑승 > 2터미널로 이동 ]"`;
    }
    return cells.join("\t");
}

export function formatCarRow(
    result: CarResult,
    region: string,
    mode: "픽업" | "샌딩",
    carType: string,
    terminal: CarTerminal = "1",
    picket = false,
): string {
    if (region === "대만" || region === "간사이" || region === "나리타" || region === "하네다") {
        return formatTerminalRow(region, result, mode, carType, terminal, picket);
    }

    const airport = region + " 국제 공항";
    const location = locationName(result);
    const pickup = mode === "픽업";
    return [
        result.fullDate,
        result.bookerName,
        region + " " + mode,
        carType === "승용차" ? "4S" : carType === "SUV" ? "7S" : "16S",
        result.arrivalTime,
        pickup ? result.flightNum : "-",
        result.bookerEngName,
        result.passengerCount,
        pickup ? airport : location,
        pickup ? location : airport,
    ].join("\t");
}
