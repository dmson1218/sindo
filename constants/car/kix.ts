import { pickupDestination, type CarResult } from "../../utils/car";

function text(title: string, content: string) {
    return { title, content, type: "text" as const };
}

function photo(title: string, file: string) {
    return { title, content: `/car/kix-${file}`, type: "image" as const, copyImage: true };
}

const receipt = text("접수 안내", `예약 건은 정상 접수 되었습니다.

현장에서 어려움 있으시면 해당 카톡으로 연락주세요. 감사합니다 😊`);

export function getStepKIX(
    mode: "픽업" | "샌딩",
    result: CarResult,
    vehicle: string,
    terminal: "1" | "2",
    picket: boolean,
) {
    const airport = `간사이 공항 (${terminal}) 터미널`;
    const date = `${result.fullDate.slice(0, 4)}/${result.arrivalDate}`;
    const monthDay = result.fullDate.slice(5).replace("-", "/");
    const weekday = new Date(result.fullDate).toLocaleDateString("ko-KR", { weekday: "short", timeZone: "UTC" });
    const greeting = text("인사말", `안녕하세요, 신도트립입니다.
${monthDay} (${weekday}) 간사이 ${mode} 확정 안내드립니다`);
    const title = mode === "픽업" ? "[간사이 공항 픽업 확정 안내]" : "[ 간사이 공항 샌딩 확정 안내 ]";
    const header = `${title}

대표자명 : ${result.bookerName} 님
탑승인원 : ${result.passengerCount}명
차량종류 : ${vehicle}`;
    if (mode === "샌딩") {
        const hotel = /[ぁ-ヿ一-鿿]/u.test(result.dropoffLocation)
            ? result.dropoffLocation
            : result.place?.name || result.dropoffLocation;
        const meeting = hotel === "장소 확인 필요" ? hotel : hotel.replace(/\s*숙소\s*앞$/, "") + " 숙소앞";
        const flight = result.flightNum ? ` (${result.flightNum})` : "";
        return [
            greeting,
            text("확정 정보", `${header} 1대

미팅시간 : ${date}, ${result.arrivalTime}
미팅장소 : ${meeting}
도착장소 : ${airport}${flight}

※ 당일 도로 상황이나 건물 구조에 따라 차량이 건물 앞까지 진입하지 못할 수 있습니다. 이 경우 인근 큰길에서 승차하셔야 할 수 있으니 참고 부탁드립니다.`),
            text("20분 무료 대기", "★ 공항 샌딩 차량은 예약하신 미팅 시간으로부터 20분간 무료 대기합니다. ( 무료 대기시간을 초과하여 추가 대기가 필요한 경우에는 30분당 JPY 2,000의 추가요금이 발생하는 점 참고 부탁드립니다. )"),
            text("접수 안내", "예약 건은 정상적으로 접수 되었습니다."),
        ];
    }

    const road = picket
        ? "진입하지 못하는 경우, 인근 큰길에서 하차하셔야 할 수 있으니 참고 부탁드립니다."
        : "진입하지 못할 수 있습니다. 이 경우 인근 큰길에서 하차하셔야 할 수 있으니 참고 부탁드립니다.";
    const photos = picket
        ? [photo("입국장 사진", "arrivals.jpeg"), photo("미팅보드 사진", "board.png")]
        : [photo(`${terminal}터미널 미팅장소`, `t${terminal}.jpeg`)];
    const instructions = picket
        ? `◎ 짐을 찾고 입국장 출구로 나오시면 기사님이 (대표자명) 미팅보드를 들고 대기하고 있습니다.

◎ 기사님과 함께 이동하신 뒤 차량 탑승 지점에서 잠시 대기해 주시기 바랍니다.`
        : `◎ 안내드린 미팅장소에 도착하셔서 본 카톡으로 연락주시면 차량이 미팅장소로 이동합니다.

◎ 미팅장소 도착 후 잠시 대기해 주시기 바랍니다.`;

    return [
        greeting,
        text("확정 정보", `${header}

도착일자 : ${date}
항공편명 : ${result.flightNum || "확인 필요"}, ${result.arrivalTime}
미팅장소 : ${airport} ${picket ? "입국장" : "지정장소"}
도착장소 : ${pickupDestination(result)}

※ 당일 도로 상황이나 건물 구조에 따라 차량이 건물 앞까지 ${road}`),
        ...photos,
        text("미팅 안내", `${instructions} 기사님이 주차장에서 차량을 가져오는 데 최대 약 10분 정도 소요될 수 있습니다.

◎ 기사님과는 일본어(번역어플)로 소통하시거나, 본 카톡으로 문의주시면 확인 도와드리겠습니다.

◎ 차량 정보는 이용일 1일 전까지 안내 드리겠습니다.`),
        receipt,
        photo("90분 무료 대기", "wait.jpeg"),
    ];
}
