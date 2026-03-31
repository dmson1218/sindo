export interface FlightSchedule {
    flightNum: string;
    arrivalTime: string;
    origin: string;
    startDate?: string;
    endDate?: string;
    days?: number[]; // 0: 일요일, 1: 월요일, ..., 6: 토요일
}

export const FlightSchedule: FlightSchedule[] = [
    // CXR
    { flightNum: "TW041", arrivalTime: "00:10", origin: "부산" },
    { flightNum: "7C2303", arrivalTime: "00:35", origin: "인천" },
    { flightNum: "TW045", arrivalTime: "00:45", origin: "청주" },
    { flightNum: "VJ835", arrivalTime: "09:35", origin: "인천" },
    { flightNum: "VN441", arrivalTime: "09:45", origin: "인천" },
    { flightNum: "VN435", arrivalTime: "10:30", origin: "부산" },
    { flightNum: "VJ919", arrivalTime: "13:35", origin: "부산" },
    { flightNum: "BX787", arrivalTime: "20:40", origin: "인천" },
    { flightNum: "WE205", arrivalTime: "22:15", origin: "인천" },
    { flightNum: "BX781", arrivalTime: "22:20", origin: "부산" },
    { flightNum: "TW033", arrivalTime: "22:30", origin: "인천" },
    { flightNum: "RF557", arrivalTime: "22:30", origin: "청주" },
    { flightNum: "TW037", arrivalTime: "22:50", origin: "대구" },
    { flightNum: "RS527", arrivalTime: "22:55", origin: "인천" },
    { flightNum: "KE467", arrivalTime: "23:05", origin: "인천" },
    { flightNum: "LJ087", arrivalTime: "23:45", origin: "인천" },
    { flightNum: "ZE561", arrivalTime: "23:55", origin: "인천" },
    { flightNum: "WE206", arrivalTime: "23:15", origin: "인천" },

    // SGN
    { flightNum: "VJ861", arrivalTime: "00:30", origin: "인천" },
    { flightNum: "OZ731", arrivalTime: "11:00", origin: "인천" },
    { flightNum: "VJ869", arrivalTime: "11:05", origin: "부산" },
    { flightNum: "KE471", arrivalTime: "12:35", origin: "인천" },
    { flightNum: "VN423", arrivalTime: "12:55", origin: "부산" },
    { flightNum: "VN409", arrivalTime: "13:45", origin: "인천" },
    { flightNum: "VJ863", arrivalTime: "14:55", origin: "인천" },
    { flightNum: "VN403", arrivalTime: "21:20", origin: "인천" },
    { flightNum: "KE475", arrivalTime: "22:10", origin: "인천" },
    { flightNum: "OZ735", arrivalTime: "22:40", origin: "인천" },
    { flightNum: "KE479", arrivalTime: "23:15", origin: "인천" },

    // DAD
    { flightNum: "TW013", arrivalTime: "00:25", origin: "인천" },
    { flightNum: "7C2217", arrivalTime: "00:30", origin: "인천" },
    { flightNum: "BX7315", arrivalTime: "00:50", origin: "부산" },
    { flightNum: "VJ879", arrivalTime: "09:40", origin: "인천" },
    { flightNum: "VJ989", arrivalTime: "10:10", origin: "부산" },
    { flightNum: "TW007", arrivalTime: "10:45", origin: "인천" },
    { flightNum: "7C2211", arrivalTime: "12:10", origin: "인천" },
    { flightNum: "VN431", arrivalTime: "13:50", origin: "인천" },
    { flightNum: "KE457", arrivalTime: "14:20", origin: "인천" },
    { flightNum: "YP621", arrivalTime: "20:40", origin: "인천" },
    { flightNum: "KE459", arrivalTime: "21:05", origin: "인천" },
    { flightNum: "WE201", arrivalTime: "21:10", origin: "인천" },
    { flightNum: "OZ755", arrivalTime: "21:35", origin: "인천" },
    { flightNum: "TW037", arrivalTime: "22:50", origin: "대구" },
    { flightNum: "LJ081", arrivalTime: "23:15", origin: "인천" },
    { flightNum: "ZE593", arrivalTime: "23:25", origin: "인천" },
    { flightNum: "RS511", arrivalTime: "23:40", origin: "인천" },
    { flightNum: "TW025", arrivalTime: "23:50", origin: "청주" },
    { flightNum: "BX773", arrivalTime: "23:50", origin: "부산" },
    { flightNum: "LJ111", arrivalTime: "23:55", origin: "부산" },
    { flightNum: "RF531", arrivalTime: "23:55", origin: "청주" },
    { flightNum: "WE202", arrivalTime: "22:40", origin: "인천" },

    // HAN
    { flightNum: "VJ963", arrivalTime: "08:55", origin: "인천" },
    { flightNum: "KE441", arrivalTime: "10:50", origin: "인천" },
    { flightNum: "OZ729", arrivalTime: "12:15", origin: "인천" },
    { flightNum: "VN417", arrivalTime: "12:35", origin: "인천" },
    { flightNum: "VJ961", arrivalTime: "13:35", origin: "인천" },
    { flightNum: "VN415", arrivalTime: "20:35", origin: "인천" },
    { flightNum: "KE447", arrivalTime: "21:35", origin: "인천" },
    { flightNum: "OZ733", arrivalTime: "22:00", origin: "인천" },
    { flightNum: "7C2201", arrivalTime: "23:45", origin: "인천" },

    // PQC
    { flightNum: "WE207", arrivalTime: "01:10", origin: "인천" },
    { flightNum: "VJ979", arrivalTime: "05:35", origin: "인천" },
    { flightNum: "VJ977", arrivalTime: "08:25", origin: "인천" },
    { flightNum: "LJ091", arrivalTime: "21:00", origin: "인천" },
    { flightNum: "7C2315", arrivalTime: "21:25", origin: "인천" },
    { flightNum: "ZE981", arrivalTime: "22:25", origin: "부산" },
    { flightNum: "KE485", arrivalTime: "22:50", origin: "인천" },
    { flightNum: "ZE581", arrivalTime: "23:20", origin: "인천" },
    { flightNum: "LJ119", arrivalTime: "23:25", origin: "부산" },
    { flightNum: "TW055", arrivalTime: "23:35", origin: "인천" },
    { flightNum: "7C2201", arrivalTime: "23:45", origin: "인천" },
    { flightNum: "WE208", arrivalTime: "02:40", origin: "인천" },
];
