export interface FlightSchedule {
    flightNum: string;
    arrivalTime: string;
    origin: string;
    startDate?: string;
    endDate?: string;
    days?: number[]; // 0: 일요일, 1: 월요일, ..., 6: 토요일
}

export const FlightSchedule: FlightSchedule[] = [
    // ===== CXR =====
    { flightNum: "TW045", arrivalTime: "00:05", origin: "청주" },
    { flightNum: "TW041", arrivalTime: "00:40", origin: "부산" },
    { flightNum: "ZE561", arrivalTime: "00:55", origin: "인천" },
    { flightNum: "LJ089", arrivalTime: "01:00", origin: "인천" },
    { flightNum: "VJ839", arrivalTime: "05:00", origin: "인천" },
    { flightNum: "VN441", arrivalTime: "09:20", origin: "인천" },
    { flightNum: "VJ837", arrivalTime: "09:30", origin: "인천" },
    { flightNum: "VJ835", arrivalTime: "09:55", origin: "인천" },
    { flightNum: "VJ991", arrivalTime: "10:35", origin: "부산" },
    { flightNum: "VN435", arrivalTime: "10:55", origin: "부산" },
    { flightNum: "VJ871", arrivalTime: "11:00", origin: "대구" },
    { flightNum: "VJ919", arrivalTime: "14:00", origin: "부산" },
    { flightNum: "KE467", arrivalTime: "21:35", origin: "인천", endDate: "2026-03-28" },
    { flightNum: "KE467", arrivalTime: "23:05", origin: "인천", startDate: "2026-03-29" },
    { flightNum: "WE205", arrivalTime: "22:00", origin: "인천" },
    { flightNum: "BX787", arrivalTime: "22:20", origin: "청주" },
    { flightNum: "RF557", arrivalTime: "22:30", origin: "부산" },
    { flightNum: "BX781", arrivalTime: "22:40", origin: "대구" },
    { flightNum: "TW037", arrivalTime: "22:55", origin: "인천" },
    { flightNum: "ZE563", arrivalTime: "23:10", origin: "인천" },
    { flightNum: "LJ087", arrivalTime: "23:20", origin: "인천" },
    {
        flightNum: "RS527",
        arrivalTime: "23:50",
        origin: "인천",
        days: [0, 3], // 일요일, 수요일
    },
    {
        flightNum: "RS527",
        arrivalTime: "23:30",
        origin: "인천",
        days: [1, 2, 4, 5, 6], // 월, 화, 목, 금, 토
    },
    { flightNum: "7C2303", arrivalTime: "01:10", origin: "인천" },
    { flightNum: "KE8465", arrivalTime: "23:40", origin: "인천" },
    { flightNum: "TW033", arrivalTime: "23:55", origin: "인천" },
    { flightNum: "7C2327", arrivalTime: "23:59", origin: "인천" },

    // ===== SGN =====
    { flightNum: "VJ861", arrivalTime: "00:45", origin: "인천" },
    { flightNum: "VJ865", arrivalTime: "10:30", origin: "인천" },
    { flightNum: "OZ731", arrivalTime: "11:00", origin: "인천" },
    { flightNum: "VJ869", arrivalTime: "11:40", origin: "부산", endDate: "2026-03-29" },
    { flightNum: "VJ869", arrivalTime: "11:05", origin: "부산", startDate: "2026-03-30" },
    { flightNum: "VN423", arrivalTime: "12:35", origin: "부산" },
    { flightNum: "KE5687", arrivalTime: "12:35", origin: "부산" },
    { flightNum: "KE471", arrivalTime: "12:50", origin: "인천" },
    { flightNum: "VN409", arrivalTime: "13:55", origin: "인천" },
    { flightNum: "VJ863", arrivalTime: "14:20", origin: "인천" },
    { flightNum: "VN403", arrivalTime: "21:20", origin: "인천" },
    { flightNum: "KE475", arrivalTime: "22:25", origin: "인천" },
    { flightNum: "OZ735", arrivalTime: "22:50", origin: "인천" },
    { flightNum: "KE479", arrivalTime: "23:20", origin: "인천" },

    // ===== DAD =====
    { flightNum: "LJ111", arrivalTime: "00:05", origin: "부산" },
    { flightNum: "TW025", arrivalTime: "00:10", origin: "청주" },
    { flightNum: "ZE593", arrivalTime: "00:20", origin: "인천" },
    { flightNum: "7C2217", arrivalTime: "00:30", origin: "인천" },
    { flightNum: "RF531", arrivalTime: "00:45", origin: "청주" },
    { flightNum: "BX7315", arrivalTime: "01:00", origin: "부산" },
    { flightNum: "KE2093", arrivalTime: "01:10", origin: "인천" },
    { flightNum: "VJ875", arrivalTime: "01:45", origin: "인천" },
    { flightNum: "VJ881", arrivalTime: "09:20", origin: "인천" },
    { flightNum: "VJ879", arrivalTime: "10:05", origin: "인천" },
    { flightNum: "TW007", arrivalTime: "10:55", origin: "인천" },
    { flightNum: "VJ989", arrivalTime: "11:00", origin: "부산" },
    { flightNum: "LJ081", arrivalTime: "12:30", origin: "인천" },
    { flightNum: "VN431", arrivalTime: "13:10", origin: "인천" },
    { flightNum: "7C2211", arrivalTime: "13:25", origin: "인천" },
    { flightNum: "KE8451", arrivalTime: "14:00", origin: "부산" },
    { flightNum: "KE457", arrivalTime: "14:15", origin: "인천" },
    { flightNum: "LJ185", arrivalTime: "19:10", origin: "부산" },
    { flightNum: "ZE597", arrivalTime: "19:40", origin: "인천" },
    { flightNum: "KE8459", arrivalTime: "20:00", origin: "부산" },
    { flightNum: "YP621", arrivalTime: "19:50", origin: "인천", days: [1, 2] },
    { flightNum: "YP621", arrivalTime: "20:45", origin: "인천", days: [0, 3, 4, 5, 6] },
    { flightNum: "WE201", arrivalTime: "21:25", origin: "인천" },
    { flightNum: "KE459", arrivalTime: "21:30", origin: "인천" },
    { flightNum: "OZ755", arrivalTime: "21:45", origin: "인천" },
    { flightNum: "TW029", arrivalTime: "22:00", origin: "대구" },
    { flightNum: "TW011", arrivalTime: "22:20", origin: "인천" },
    { flightNum: "TW013", arrivalTime: "23:35", origin: "인천" },
    { flightNum: "RS511", arrivalTime: "23:40", origin: "인천" },
    { flightNum: "BX773", arrivalTime: "23:50", origin: "부산" },
    { flightNum: "LJ111", arrivalTime: "23:55", origin: "부산" },

    // ===== HAN =====
    { flightNum: "7C2201", arrivalTime: "00:40", origin: "인천" },
    { flightNum: "VJ963", arrivalTime: "09:30", origin: "인천" },
    { flightNum: "VJ981", arrivalTime: "11:00", origin: "부산" },
    { flightNum: "KE441", arrivalTime: "11:10", origin: "인천" },
    { flightNum: "OZ729", arrivalTime: "12:10", origin: "인천" },
    { flightNum: "VN429", arrivalTime: "13:05", origin: "부산" },
    { flightNum: "VN417", arrivalTime: "13:25", origin: "인천" },
    { flightNum: "VJ961", arrivalTime: "14:10", origin: "인천" },
    { flightNum: "VJ957", arrivalTime: "17:20", origin: "부산" },
    { flightNum: "VN415", arrivalTime: "20:55", origin: "인천" },
    { flightNum: "KE447", arrivalTime: "21:45", origin: "인천" },
    { flightNum: "OZ733", arrivalTime: "22:25", origin: "인천" },
];
