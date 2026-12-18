export interface CarResult {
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

export function meetingPoint(location: string): string {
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

export function formatCarRow(
    result: CarResult,
    region: string,
    mode: "픽업" | "샌딩",
    carType: string,
): string {
    const airport = region + " 국제 공항";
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
        pickup ? airport : result.dropoffLocation,
        pickup ? result.dropoffLocation : airport,
    ].join("\t");
}
