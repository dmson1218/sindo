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

export const getStepSGN = (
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
                content: `안녕하세요, 신도트립 입니다.\n호치민 국제공항 픽업 확정 안내 드립니다.`,
                type: "text",
            },
            { title: "사진 1", content: "/car/sgn_p_1.png", type: "image" },
            {
                title: "확정 정보",
                content: `[ 호치민 국제공항 픽업 확정안내 ]\n\n대표자명 : ${result.bookerName} 님\n이용인원 : ${result.passengerCount}명\n차량종류 : ${carType}\n\n이용일자 : ${result.arrivalDate}\n항공편명 : ${result.flightNum}, ${result.arrivalTime}\n미팅장소 : 호치민 탄손누트 국제공항 11번 기둥\n도착장소 : ${googlePlaceName}\n( ${googlePlaceURL} )`,
                type: "text",
            },
            {
                title: "이용 방법",
                content: `[이용방법]\n호치민 국제공항 도착 후 입국장을 나오시면, 11번 기둥에서 (대표자명) 미팅보드를 확인 후 안내에 따라 서비스 이용을 부탁드립니다.`,
                type: "text",
            },
            {
                title: "참고 사항",
                content: `※ 참고사항\n● 호치민 공항의 특성상 차량 대기 공간이 거리가 있어 차량 미팅까지 최대 10분까지 걸립니다.\n\n● 수하물을 찾으실 때 카톡으로 알려주시면, 기사님께 바로 전달하여 더욱 원활한 이용을 도와드리고 있습니다.`,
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
            content: `안녕하세요, 신도트립 입니다.\n"호치민 국제공항 샌딩" 확정 안내 드립니다.`,
            type: "text",
        },
        {
            title: "확정 정보",
            content: `[ 호치민 국제공항 샌딩 확정안내 ]\n\n대표자명 : ${result.bookerName} 님\n이용인원 : ${result.passengerCount}명\n차량종류 : ${carType}\n\n미팅시간 : ${result.arrivalDate}, ${result.arrivalTime}\n미팅장소 : ${googlePlaceName} 숙소 앞\n도착장소 : 탄손누트공항 터미널 2 (국제선)\n\n* 요청하신 미팅 장소에서 기사님이 대기하고 있습니다. 차량 정보 확인 후 서비스 이용 해주시면 됩니다.`,
            type: "text",
        },
        {
            title: "접수 안내",
            content: `문의사항 있으시면 언제든지 연락 바랍니다. 또한 현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다☺️`,
            type: "text",
        },
    ];
};
