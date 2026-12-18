import { analysisError } from "@/utils/analysisError";
import { FlightSchedule } from "@/constants/flights";
import { CheckResult, ParsedData } from "@/types/check";
import { useState } from "react";

export function useCheck() {
    const [result, setResult] = useState<CheckResult | null>(null);
    const [loading, setLoading] = useState(false);

    const checkFlightValidity = (flightNum: string, arrivalTime: string, fullDate: string) => {
        const targetDate = new Date(fullDate);
        const targetDay = targetDate.getDay();

        const matchedSchedules = FlightSchedule.filter((s) => {
            if (s.flightNum !== flightNum || s.arrivalTime !== arrivalTime) return false;
            if (s.days && !s.days.includes(targetDay)) return false;
            return true;
        });

        if (matchedSchedules.length === 0) return { isMatch: false };

        const validSchedule = matchedSchedules.find((s) => {
            const start = s.startDate ? new Date(s.startDate) : new Date("2000-01-01");
            const end = s.endDate ? new Date(s.endDate) : new Date("2099-12-31");
            return targetDate >= start && targetDate <= end;
        });

        return { isMatch: !!validSchedule };
    };

    const analyze = async (rawInput: string) => {
        setResult(null);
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
            const validity = checkFlightValidity(data.flightNum, data.arrivalTime, data.fullDate);
            const hour = parseInt(data.arrivalTime.split(":")[0]);

            const analysisResult = {
                ...data,
                isFlightMatch: FlightSchedule.some((s) => s.flightNum === data.flightNum),
                isTimeMatch: validity.isMatch,
                isMidnight: hour >= 0 && hour <= 3,
            };
            setResult(analysisResult);
            return analysisResult;
        } catch {
            alert("분석 중 오류 발생");
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { result, setResult, loading, analyze };
}
