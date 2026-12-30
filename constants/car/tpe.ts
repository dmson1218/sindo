import { pickupDestination, taiwanPickupGate, type CarResult } from "../../utils/car";

interface CarSection {
    title: string;
    content: string;
    type: "text" | "image";
    copyImage?: boolean;
}

const closingNotices: CarSection[] = [
    {
        title: "접수 안내",
        content: `* 예약건은 정상적으로 접수 되었습니다.

기사님과 차량정보는 이용일 1일전까지 안내 드리겠습니다.
문의사항은 언제든지 연락주세요. 감사합니다 😊`,
        type: "text",
    },
    {
        title: "음식물 섭취 추가 안내",
        content: `📢 대만 차량 이용 안내

쾌적한 이동을 위해 차량 탑승 시 아래 내용을 꼭 참고해 주세요!

📌 차량 내 음식물 및 음료 섭취 불가 (뚜껑 있는 생수만 가능)
📌 무단 취식으로 오염 시 세차/복구 비용이 청구될 수 있습니다.
(* 건강상 이유나 영유아 동반 등 부득이한 경우 사전에 카카오톡 채널로 말씀해 주세요.)`,
        type: "text",
    },
];

export const getStepTPE = (
    mode: "픽업" | "샌딩",
    region: string,
    result: CarResult,
    carType: string,
    terminal: "1" | "2" = "1",
    picket = false,
): CarSection[] => {
    if (mode === "픽업") {
        const gate = taiwanPickupGate(terminal);
        const meetingPlace = `타오위안 공항 (${terminal}) 터미널 ${picket ? "입국장" : gate + " 앞"}`;
        const gateSteps: CarSection[] = picket
            ? []
            : [
                {
                    title: `${gate} 사진`,
                    content: terminal === "1" ? "/car/tpe-t1-gate19.jpeg" : "/car/tpe-t2-gate28.png",
                    type: "image",
                    copyImage: true,
                },
                {
                    title: "위치 사진 요청",
                    content: `* ${gate} 도착하시어, 계신 위치 사진 한장을 이 채팅방에 보내주세요.\n\n* 기사님은 주차장에서 미리 대기하며, 연락을 주시면 ${gate} 미팅장소로 이동하여 서비스 도움 드립니다.`,
                    type: "text",
                },
            ];
        const meetingNotice = picket
            ? "* 타오위안 입국장 출구 우측으로 나오시면 기사님이 (대표자 한글명) 미팅보드 들고 대기합니다. 성함 말씀하신 후 서비스 이용 부탁드립니다."
            : `* 타오위안 입국장으로 나오신 후 ${gate}에 도착하시면 메시지 부탁드립니다. 주차장에서 대기 중인 기사님께 전달하여 바로 탑승하실 수 있도록 안내해 드리겠습니다.`;
        return [
            {
                title: "인사말",
                content: `안녕하세요, 신도트립 입니다.\n타오위안 공항 픽업 확정 안내 드립니다.`,
                type: "text",
            },
            {
                title: "확정 정보",
                content: `[공항 픽업 확정 안내]\n\n대표자명 : ${result.bookerName} 님\n이용인원 : ${result.passengerCount}명\n차량종류 : ${carType}\n\n도착일자 : ${result.arrivalDate}\n항공편명 : ${result.flightNum}, ${result.arrivalTime}\n미팅장소 : ${meetingPlace}\n도착장소 : ${pickupDestination(result)}\n\n${meetingNotice}`,
                type: "text",
            },
            ...gateSteps,
            { title: "사진 1", content: "/car/tpe_p_1.png", type: "image", copyImage: true },
            {
                title: "추천 상품",
                content: `■ 대만 추천 상품 안내\nhttps://m.site.naver.com/1G7YC\n\n*한국어 택시투어\n*8시간 이용 기준\n*픽업/드랍 포함\n*코스 선택 가능\n\n승용 (1인~4인 탑승): 226,900원\nSUV (3인~4인 탑승) : 289,900원\n밴 (5인~7인 탑승) : 332,900원\n\n▼ 대만상품 더보기\nhttps://m.site.naver.com/1G7Xp\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                type: "text",
            },
            ...closingNotices,
        ];
    }

    const hotelMeeting = result.place
        ? `${result.place.name} 숙소앞\n( ${result.place.url} )`
        : `${result.dropoffLocation} 숙소앞`;
    return [
        {
            title: "인사말",
            content: `안녕하세요, 신도트립 입니다.\n타오위안 공항 샌딩 확정 안내 드립니다.`,
            type: "text",
        },
        {
            title: "확정 정보",
            content: `[공항 샌딩 확정 안내]\n\n대표자명 : ${result.bookerName} 님\n이용인원 : ${result.passengerCount}명\n차량종류 : ${carType}\n\n미팅시간 : ${result.arrivalDate}, ${result.arrivalTime}\n미팅장소 : ${hotelMeeting}\n도착장소 : 타오위안 공항 (${terminal}) 터미널\n* 항공편명 : ${result.flightNum}\n\n* 요청하신 미팅장소에서 기사님이 대기하고 있습니다. 미팅장소에서 정보 확인 후 서비스 이용 부탁드립니다.`,
            type: "text",
        },
        {
            title: "추가 안내",
            content: `★ 공항 샌딩 차량은 예약하신 미팅 시간으로부터 10분간 무료 대기합니다. 10분이 경과되면 대기 차량은 철수 하오니 미팅시간에 맞춰 탑승해 주시길 부탁드립니다.`,
            type: "text",
        },
        {
            title: "추천 상품",
            content: `■ 대만 추천 상품 안내\nhttps://m.site.naver.com/1G7YC\n\n*한국어 택시투어\n*8시간 이용 기준\n*픽업/드랍 포함\n*코스 선택 가능\n\n승용 (1인~4인 탑승): 226,900원\nSUV (3인~4인 탑승) : 289,900원\n밴 (5인~7인 탑승) : 332,900원\n\n▼ 대만상품 더보기\nhttps://m.site.naver.com/1G7Xp\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
            type: "text",
        },
        ...closingNotices,
    ];
};
