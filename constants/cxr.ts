export interface FlightSchedule {
    flightNum: string;
    arrivalTime: string;
    origin: string;
    startDate?: string;
    endDate?: string;
    days?: number[]; // 0: 일요일, 1: 월요일, ..., 6: 토요일
}

export const CXR: FlightSchedule[] = [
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
    { flightNum: "7C2303", arrivalTime: "23:35", origin: "인천" },
    { flightNum: "KE8465", arrivalTime: "23:40", origin: "인천" },
    { flightNum: "TW033", arrivalTime: "23:55", origin: "인천" },
    { flightNum: "7C2327", arrivalTime: "23:59", origin: "인천" },
];
