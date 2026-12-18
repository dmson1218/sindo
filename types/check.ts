export interface Passenger {
    name: string;
    birth: string;
    birthIssue?: "ambiguous" | "future" | "afterTravel" | "sourceMismatch" | "sourceUnclear";
    kor?: string;
}

export interface ParsedData {
    arrivalDate: string;
    fullDate: string;
    flightNum: string;
    arrivalTime: string;
    meetingDate: string;
    meetingTime: string;
    bookerName: string;
    passengerCount: number;
    passengers: Passenger[];
    passengerDisplay: string;
    destination?: string;
}

export interface CheckResult extends ParsedData {
    flightWarning: string | null;
    birthWarning: string | null;
    isMidnight: boolean;
}

export type ProductMode = "입국" | "출국";
export type Region = "나트랑" | "다낭" | "호치민" | "하노이" | "푸꾸옥";

export interface Section {
    title: string;
    content: string;
    type: "text" | "image";
}
