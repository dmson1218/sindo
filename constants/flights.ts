import type { Region } from "../types/check";

export interface FlightSchedule {
    region: Region;
    flightNum: string;
    arrivalTime: string;
    origin: string;
    startDate?: string;
    endDate?: string;
    days?: number[]; // 0: 일요일, 1: 월요일, ..., 6: 토요일
}

export const FlightSchedule: FlightSchedule[] = [
    // CXR
    { region: "나트랑", flightNum: "WE205", arrivalTime: "00:10", origin: "인천" },
    { region: "나트랑", flightNum: "TW041", arrivalTime: "00:40", origin: "부산" },
    { region: "나트랑", flightNum: "ZE561", arrivalTime: "00:55", origin: "인천" },
    { region: "나트랑", flightNum: "7C2303", arrivalTime: "01:10", origin: "인천" },
    { region: "나트랑", flightNum: "VN441", arrivalTime: "09:20", origin: "인천" },
    { region: "나트랑", flightNum: "VJ835", arrivalTime: "09:55", origin: "인천" },
    { region: "나트랑", flightNum: "VJ991", arrivalTime: "10:35", origin: "부산" },
    { region: "나트랑", flightNum: "VN435", arrivalTime: "11:05", origin: "부산" },
    { region: "나트랑", flightNum: "BX103", arrivalTime: "20:20", origin: "인천" },
    { region: "나트랑", flightNum: "KE467", arrivalTime: "21:25", origin: "인천" },
    { region: "나트랑", flightNum: "RF557", arrivalTime: "22:30", origin: "청주" },
    { region: "나트랑", flightNum: "BX755", arrivalTime: "22:40", origin: "부산" },
    { region: "나트랑", flightNum: "LJ127", arrivalTime: "23:20", origin: "인천" },
    { region: "나트랑", flightNum: "RS115", arrivalTime: "23:30", origin: "인천" },
    { region: "나트랑", flightNum: "TW037", arrivalTime: "23:35", origin: "대구" },
    { region: "나트랑", flightNum: "TW045", arrivalTime: "23:50", origin: "청주" },
    { region: "나트랑", flightNum: "TW033", arrivalTime: "23:55", origin: "인천" },

    // SGN
    { region: "호치민", flightNum: "VJ861", arrivalTime: "00:45", origin: "인천" },
    { region: "호치민", flightNum: "9G401", arrivalTime: "03:55", origin: "인천" },
    { region: "호치민", flightNum: "OZ731", arrivalTime: "11:00", origin: "인천" },
    { region: "호치민", flightNum: "VJ869", arrivalTime: "11:40", origin: "부산" },
    { region: "호치민", flightNum: "VN423", arrivalTime: "12:35", origin: "부산" },
    { region: "호치민", flightNum: "KE471", arrivalTime: "12:50", origin: "인천" },
    { region: "호치민", flightNum: "VN409", arrivalTime: "13:55", origin: "인천" },
    { region: "호치민", flightNum: "VJ863", arrivalTime: "14:20", origin: "인천" },
    { region: "호치민", flightNum: "VN403", arrivalTime: "21:20", origin: "인천" },
    { region: "호치민", flightNum: "KE475", arrivalTime: "22:25", origin: "인천" },
    { region: "호치민", flightNum: "OZ735", arrivalTime: "22:50", origin: "인천" },
    { region: "호치민", flightNum: "KE479", arrivalTime: "23:50", origin: "인천" },

    // DAD
    { region: "다낭", flightNum: "LJ763", arrivalTime: "00:05", origin: "부산" },
    { region: "다낭", flightNum: "TW025", arrivalTime: "00:10", origin: "청주" },
    { region: "다낭", flightNum: "ZE593", arrivalTime: "00:20", origin: "인천" },
    { region: "다낭", flightNum: "RF531", arrivalTime: "00:45", origin: "청주" },
    { region: "다낭", flightNum: "BX779", arrivalTime: "01:00", origin: "부산" },
    { region: "다낭", flightNum: "KE2093", arrivalTime: "01:00", origin: "부산" },
    { region: "다낭", flightNum: "VN433", arrivalTime: "03:00", origin: "인천" },
    { region: "다낭", flightNum: "VJ879", arrivalTime: "10:05", origin: "인천" },
    { region: "다낭", flightNum: "VJ989", arrivalTime: "11:00", origin: "부산" },
    { region: "다낭", flightNum: "7C2211", arrivalTime: "13:05", origin: "인천" },
    { region: "다낭", flightNum: "VN431", arrivalTime: "13:15", origin: "인천" },
    { region: "다낭", flightNum: "KE457", arrivalTime: "14:15", origin: "인천" },
    { region: "다낭", flightNum: "WE201", arrivalTime: "21:15", origin: "인천" },
    { region: "다낭", flightNum: "KE459", arrivalTime: "21:40", origin: "인천" },
    { region: "다낭", flightNum: "TW029", arrivalTime: "22:00", origin: "대구" },
    { region: "다낭", flightNum: "TW011", arrivalTime: "22:20", origin: "인천" },
    { region: "다낭", flightNum: "BX775", arrivalTime: "23:50", origin: "부산" },

    // HAN
    { region: "하노이", flightNum: "7C2201", arrivalTime: "00:40", origin: "인천" },
    { region: "하노이", flightNum: "9G411", arrivalTime: "03:35", origin: "인천" },
    { region: "하노이", flightNum: "VJ981", arrivalTime: "11:00", origin: "부산" },
    { region: "하노이", flightNum: "KE441", arrivalTime: "11:10", origin: "인천" },
    { region: "하노이", flightNum: "OZ729", arrivalTime: "12:10", origin: "인천" },
    { region: "하노이", flightNum: "VN429", arrivalTime: "13:15", origin: "부산" },
    { region: "하노이", flightNum: "VN417", arrivalTime: "13:25", origin: "인천" },
    { region: "하노이", flightNum: "VJ961", arrivalTime: "14:10", origin: "인천" },
    { region: "하노이", flightNum: "VN415", arrivalTime: "20:55", origin: "인천" },
    { region: "하노이", flightNum: "KE447", arrivalTime: "21:45", origin: "인천" },
    { region: "하노이", flightNum: "WE271", arrivalTime: "22:20", origin: "인천" },
    { region: "하노이", flightNum: "OZ733", arrivalTime: "22:25", origin: "인천" },

    // PQC
    { region: "푸꾸옥", flightNum: "VJ979", arrivalTime: "06:00", origin: "인천" },
    { region: "푸꾸옥", flightNum: "VJ977", arrivalTime: "08:50", origin: "인천" },
    { region: "푸꾸옥", flightNum: "9G455", arrivalTime: "09:15", origin: "인천" },
    { region: "푸꾸옥", flightNum: "VJ969", arrivalTime: "11:05", origin: "부산" },
    { region: "푸꾸옥", flightNum: "9G451", arrivalTime: "15:40", origin: "인천" },
    { region: "푸꾸옥", flightNum: "LJ135", arrivalTime: "21:00", origin: "인천" },
    { region: "푸꾸옥", flightNum: "ZE581", arrivalTime: "21:20", origin: "인천" },
    { region: "푸꾸옥", flightNum: "7C2315", arrivalTime: "22:15", origin: "인천" },
    { region: "푸꾸옥", flightNum: "KE485", arrivalTime: "22:25", origin: "인천" },
    { region: "푸꾸옥", flightNum: "TW055", arrivalTime: "23:05", origin: "인천" },
    { region: "푸꾸옥", flightNum: "ZE981", arrivalTime: "23:30", origin: "부산" },
];
