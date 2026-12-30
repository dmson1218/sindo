import { naritaVehicleTerminal, type CarResult, type CarTerminal } from "../../utils/car";
import { driverInfo, japanGreeting, japanHotel, photo, pickupGuide, pickupWait, receipt, sendingWait, text } from "./japan";

export type NaritaWing = "남쪽" | "북쪽";

function routePhoto(terminal: CarTerminal, wing: NaritaWing) {
    if (terminal === "1") {
        return photo(`1터미널 ${wing} 미팅장소`, wing === "남쪽" ? "nrt-t1-south.jpeg" : "nrt-t1-north.jpeg");
    }
    return photo(`${terminal}터미널 미팅장소`, `nrt-t${terminal}.png`);
}

export function getStepNRT(
    mode: "픽업" | "샌딩",
    result: CarResult,
    vehicle: string,
    terminal: CarTerminal,
    picket: boolean,
    wing: NaritaWing,
) {
    return tokyoSteps("나리타", mode, result, vehicle, terminal, picket, wing);
}

export function getStepHND(
    mode: "픽업" | "샌딩",
    result: CarResult,
    vehicle: string,
    terminal: "2" | "3",
    picket: boolean,
) {
    return tokyoSteps("하네다", mode, result, vehicle, terminal, picket);
}

function tokyoSteps(
    name: "나리타" | "하네다",
    mode: "픽업" | "샌딩",
    result: CarResult,
    vehicle: string,
    terminal: CarTerminal,
    picket: boolean,
    wing: NaritaWing = "남쪽",
) {
    const greeting = japanGreeting(name, mode, result);
    const haneda = name === "하네다";
    const stop = haneda ? terminal : naritaVehicleTerminal(terminal, mode, picket);
    const airport = `${name} 공항 (${stop}) 터미널`;
    const shuttle = stop !== terminal;
    const date = `${result.fullDate.slice(0, 4)}/${result.arrivalDate}`;
    const header = `[${name} 공항 ${mode} 확정 안내]

대표자명 : ${result.bookerName} 님
탑승인원 : ${result.passengerCount}명
차량종류 : ${vehicle}`;
    const road = `※ 당일 도로 상황이나 건물 구조에 따라 차량이 건물 앞까지 진입하지 못할 수 있습니다. 이 경우 인근 큰길에서 ${mode === "픽업" ? "하차" : "승차"}하셔야 할 수 있으니 참고 부탁드립니다.`;

    if (mode === "샌딩") {
        const flight = result.flightNum ? ` (${result.flightNum})` : "";
        const transfer = shuttle ? "\n[ 2터미널 셔틀탑승 > 3터미널로 이동 ]" : "";
        return [
            greeting,
            text("확정 정보", `${header}

미팅시간 : ${date}, ${result.arrivalTime}
미팅장소 : ${japanHotel(result, " 숙소 앞")}
도착장소 : ${airport}${flight}${transfer}

${road}`),
            sendingWait,
            text("미팅 안내", `◎ 요청하신 미팅장소에서 기사님이 대기하고 있습니다. 미팅장소에서 정보 확인 후 서비스 이용 부탁드립니다.

${driverInfo}`),
            receipt,
        ];
    }

    let meeting = airport;
    let image: ReturnType<typeof photo> | undefined;
    if (haneda) {
        meeting += picket ? " 입국장" : " 지정장소";
        if (!picket) image = photo(`${terminal}터미널 미팅장소`, `hnd-t${terminal}.jpg`);
        else if (terminal === "3") image = photo("3터미널 입국장", "hnd-t3-picket.png");
    } else {
        if (shuttle) meeting += " 지정장소\n★3터미널에서 셔틀을 이용하여 2터미널로 이동★";
        else if (terminal === "3") meeting += " 입국장";
        if (!picket) image = routePhoto(terminal, wing);
    }
    const destination = result.place ? `${result.place.name}\n${result.place.url}` : result.dropoffLocation;
    return [
        greeting,
        text("확정 정보", `${header}

도착일자 : ${date}
항공편명 : ${result.flightNum || "확인 필요"}, ${result.arrivalTime}
미팅장소 : ${meeting}
도착장소 : ${destination}

${road}`),
        ...(image ? [image] : []),
        pickupGuide(picket),
        receipt,
        pickupWait,
    ];
}
