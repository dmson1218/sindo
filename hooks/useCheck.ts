import { analysisError } from "@/utils/analysisError";
import { flightWarning } from "@/utils/bookingValidation";
import { birthWarning } from "@/utils/birth";
import type { CheckResult, ParsedData, ProductMode, Region } from "@/types/check";
import { useMemo, useState } from "react";

export function useCheck(region: Region, mode: ProductMode) {
    const [data, setData] = useState<ParsedData | null>(null);
    const [loading, setLoading] = useState(false);

    const result = useMemo<CheckResult | null>(() => data && ({
        ...data,
        flightWarning: flightWarning(data, region, mode),
        birthWarning: birthWarning(data.passengers),
        isMidnight: data.arrivalTime < "04:00",
    }), [data, region, mode]);

    const analyze = async (rawInput: string) => {
        setData(null);
        setLoading(true);
        try {
            const response = await fetch("/api/check", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: rawInput }),
            });
            if (!response.ok) {
                alert(analysisError(response.status) ?? "분석 중 오류 발생");
                return null;
            }
            const data: ParsedData = await response.json();
            setData(data);
            return data;
        } catch {
            alert("분석 중 오류 발생");
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { result, loading, analyze };
}
