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
    { flightNum: "WE205", arrivalTime: "00:10", origin: "인천" },
    { flightNum: "TW041", arrivalTime: "00:40", origin: "부산" },
    { flightNum: "ZE561", arrivalTime: "00:55", origin: "인천" },
    { flightNum: "7C2303", arrivalTime: "01:10", origin: "인천" },
    { flightNum: "VN441", arrivalTime: "09:20", origin: "인천" },
    { flightNum: "VJ835", arrivalTime: "09:55", origin: "인천" },
    { flightNum: "VJ991", arrivalTime: "10:35", origin: "부산" },
    { flightNum: "VN435", arrivalTime: "11:05", origin: "부산" },
    { flightNum: "BX103", arrivalTime: "20:20", origin: "인천" },
    { flightNum: "KE467", arrivalTime: "21:25", origin: "인천" },
    { flightNum: "RF557", arrivalTime: "22:30", origin: "청주" },
    { flightNum: "BX755", arrivalTime: "22:40", origin: "부산" },
    { flightNum: "LJ127", arrivalTime: "23:20", origin: "인천" },
    { flightNum: "RS115", arrivalTime: "23:30", origin: "인천" },
    { flightNum: "TW037", arrivalTime: "23:35", origin: "대구" },
    { flightNum: "TW045", arrivalTime: "23:50", origin: "청주" },
    { flightNum: "TW033", arrivalTime: "23:55", origin: "인천" },

    // SGN
    { flightNum: "VJ861", arrivalTime: "00:45", origin: "인천" },
    { flightNum: "9G401", arrivalTime: "03:55", origin: "인천" },
    { flightNum: "OZ731", arrivalTime: "11:00", origin: "인천" },
    { flightNum: "VJ869", arrivalTime: "11:40", origin: "부산" },
    { flightNum: "VN423", arrivalTime: "12:35", origin: "부산" },
    { flightNum: "KE471", arrivalTime: "12:50", origin: "인천" },
    { flightNum: "VN409", arrivalTime: "13:55", origin: "인천" },
    { flightNum: "VJ863", arrivalTime: "14:20", origin: "인천" },
    { flightNum: "VN403", arrivalTime: "21:20", origin: "인천" },
    { flightNum: "KE475", arrivalTime: "22:25", origin: "인천" },
    { flightNum: "OZ735", arrivalTime: "22:50", origin: "인천" },
    { flightNum: "KE479", arrivalTime: "23:50", origin: "인천" },

    // DAD
    { flightNum: "LJ763", arrivalTime: "00:05", origin: "부산" },
    { flightNum: "TW025", arrivalTime: "00:10", origin: "청주" },
    { flightNum: "ZE593", arrivalTime: "00:20", origin: "인천" },
    { flightNum: "RF531", arrivalTime: "00:45", origin: "청주" },
    { flightNum: "BX779", arrivalTime: "01:00", origin: "부산" },
    { flightNum: "KE2093", arrivalTime: "01:00", origin: "부산" },
    { flightNum: "VN433", arrivalTime: "03:00", origin: "인천" },
    { flightNum: "VJ879", arrivalTime: "10:05", origin: "인천" },
    { flightNum: "VJ989", arrivalTime: "11:00", origin: "부산" },
    { flightNum: "7C2211", arrivalTime: "13:05", origin: "인천" },
    { flightNum: "VN431", arrivalTime: "13:15", origin: "인천" },
    { flightNum: "KE457", arrivalTime: "14:15", origin: "인천" },
    { flightNum: "WE201", arrivalTime: "21:15", origin: "인천" },
    { flightNum: "KE459", arrivalTime: "21:40", origin: "인천" },
    { flightNum: "TW029", arrivalTime: "22:00", origin: "대구" },
    { flightNum: "TW011", arrivalTime: "22:20", origin: "인천" },
    { flightNum: "BX775", arrivalTime: "23:50", origin: "부산" },

    // HAN
    { flightNum: "7C2201", arrivalTime: "00:40", origin: "인천" },
    { flightNum: "9G411", arrivalTime: "03:35", origin: "인천" },
    { flightNum: "VJ981", arrivalTime: "11:00", origin: "부산" },
    { flightNum: "KE441", arrivalTime: "11:10", origin: "인천" },
    { flightNum: "OZ729", arrivalTime: "12:10", origin: "인천" },
    { flightNum: "VN429", arrivalTime: "13:15", origin: "부산" },
    { flightNum: "VN417", arrivalTime: "13:25", origin: "인천" },
    { flightNum: "VJ961", arrivalTime: "14:10", origin: "인천" },
    { flightNum: "VN415", arrivalTime: "20:55", origin: "인천" },
    { flightNum: "KE447", arrivalTime: "21:45", origin: "인천" },
    { flightNum: "WE271", arrivalTime: "22:20", origin: "인천" },
    { flightNum: "OZ733", arrivalTime: "22:25", origin: "인천" },

    // PQC
    { flightNum: "VJ979", arrivalTime: "06:00", origin: "인천" },
    { flightNum: "VJ977", arrivalTime: "08:50", origin: "인천" },
    { flightNum: "9G455", arrivalTime: "09:15", origin: "인천" },
    { flightNum: "VJ969", arrivalTime: "11:05", origin: "부산" },
    { flightNum: "9G451", arrivalTime: "15:40", origin: "인천" },
    { flightNum: "LJ135", arrivalTime: "21:00", origin: "인천" },
    { flightNum: "ZE581", arrivalTime: "21:20", origin: "인천" },
    { flightNum: "7C2315", arrivalTime: "22:15", origin: "인천" },
    { flightNum: "KE485", arrivalTime: "22:25", origin: "인천" },
    { flightNum: "TW055", arrivalTime: "23:05", origin: "인천" },
    { flightNum: "ZE981", arrivalTime: "23:30", origin: "부산" },
];
