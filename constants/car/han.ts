// types/check 대신 차량용 전용 타입 인터페이스 정의 (또는 types/car에서 가져오기)
interface CarResult {
    bookerName: string;
    passengerCount: number;
    passengerDisplay: string;
    arrivalDate: string;
    arrivalTime: string;
    flightNum: string;
    luggageInfo: string;
    dropoffLocation: string;
}

interface CarSection {
    title: string;
    content: string;
    type: "text" | "image";
}

export const getStepHAN = (
    mode: "픽업" | "샌딩",
    region: string,
    result: CarResult,
    carType: string,
    googlePlaceName?: string,
    googlePlaceURL?: string,
): CarSection[] => {
    if (mode === "픽업") {
        return [
            {
                title: "인사말",
                content: `안녕하세요, 신도트립 입니다.\n"하노이 국제공항 픽업 확정 안내 드립니다.`,
                type: "text",
            },
            { title: "사진 1", content: "/car/han_p_1.png", type: "image" },
            {
                title: "확정 정보",
                content: `[하노이 국제공항 픽업 확정안내]\n\n대표자명 : ${result.bookerName} 님\n이용인원 : ${result.passengerCount}명\n차량종류 : ${carType}\n\n이용일자 : ${result.arrivalDate}\n항공편명 : ${result.flightNum}, ${result.arrivalTime}\n미팅장소 : 하노이 노이바이 국제공항 17번 기둥\n도착장소 : ${googlePlaceName}\n( ${googlePlaceURL} )`,
                type: "text",
            },
            {
                title: "이용 방법",
                content: `[이용방법]\n하노이 국제공항 입국장 17번 기둥 앞에서 (대표자명) 미팅보드를 든 기사님이 대기하고 있습니다.\n\n기사님과 미팅 후 정보를 확인한 뒤, 함께 주차장으로 이동하여 차량에 탑승해 주세요.\n\n※ 하노이 공항 운영 규정에 따라 차량이 17번 기둥 앞까지 진입할 수 없는 점 참고 부탁드립니다.`,
                type: "text",
            },
            { title: "사진 2", content: "/car/public.png", type: "image" },
            {
                title: "접수 안내",
                content: `문의사항 있으시면 언제든지 연락 바랍니다. 또한 현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다☺️`,
                type: "text",
            },
        ];
    }

    // 샌딩 모드
    return [
        {
            title: "인사말",
            content: `안녕하세요, 신도트립 입니다.\n"하노이 국제공항 샌딩" 확정 안내 드립니다.`,
            type: "text",
        },
        {
            title: "확정 정보",
            content: `[ 하노이 국제공항 샌딩 확정안내 ]\n\n대표자명 : ${result.bookerName} 님\n이용인원 : ${result.passengerCount}명\n차량종류 : ${carType}\n\n미팅시간 : ${result.arrivalDate}, ${result.arrivalTime}\n미팅장소 : ${googlePlaceName} 숙소 앞\n도착장소 : 하노이 노이바이 국제공항\n\n* 요청하신 미팅 장소에서 기사님이 대기하고 있습니다. 차량 정보 확인 후 서비스 이용 해주시면 됩니다.`,
            type: "text",
        },
        {
            title: "접수 안내",
            content: `문의사항 있으시면 언제든지 연락 바랍니다. 또한 현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다☺️`,
            type: "text",
        },
    ];
};
