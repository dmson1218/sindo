export interface Passenger {
    name: string;
    birth: string;
}

export interface ParsedData {
    arrivalDate: string;
    fullDate: string;
    passengerDisplay: string;
    flightNum: string;
    arrivalTime: string;
    passengerCount: number;
    passengers: Passenger[];
    bookerName: string;
}

export interface CheckResult extends ParsedData {
    isFlightMatch: boolean;
    isTimeMatch: boolean;
    isMidnight: boolean;
}
