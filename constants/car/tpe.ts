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

export const getStepTPE = (
    mode: "픽업" | "샌딩",
    region: string,
    result: CarResult,
    carType: string,
    terminal?: string,
    googlePlaceName?: string,
    googlePlaceURL?: string,
): CarSection[] => {
    if (mode === "픽업") {
        return [
            {
                title: "인사말",
                content: `안녕하세요, 신도트립 입니다.\n타오위안 공항 픽업 확정 안내 드립니다.`,
                type: "text",
            },
            {
                title: "확정 정보",
                content: `[공항 픽업 확정 안내]\n\n대표자명 : ${result.bookerName} 님\n이용인원 : ${result.passengerCount}명\n차량종류 : ${carType}\n\n도착일자 : ${result.arrivalDate}\n항공편명 : ${result.flightNum}, ${result.arrivalTime}\n미팅장소 : 타오위안 공항 (${terminal}) 터미널 입국장\n도착장소 : ${googlePlaceName}\n( ${googlePlaceURL} )\n\n* 타오위안 입국장 출구 우측으로 나오시면 기사님이 (대표자 한글명) 미팅보드 들고 대기합니다. 성함 말씀하신 후 서비스 이용 부탁드립니다.`,
                type: "text",
            },
            { title: "사진 1", content: "/car/tpe_p_1.png", type: "image" },
            {
                title: "추천 상품",
                content: `■ 대만 추천 상품 안내\nhttps://m.site.naver.com/1G7YC\n\n*한국어 택시투어\n*8시간 이용 기준\n*픽업/드랍 포함\n*코스 선택 가능\n\n승용 (1인~4인 탑승): 226,900원\nSUV (3인~4인 탑승) : 289,900원\n밴 (5인~7인 탑승) : 332,900원\n\n▼ 대만상품 더보기\nhttps://m.site.naver.com/1G7Xp\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                type: "text",
            },
            {
                title: "접수 안내",
                content: `배차정보는 이용일 1일전까지 안내 드리겠습니다. 감사합니다😄`,
                type: "text",
            },
            {
                title: "구매 확정",
                content: `★★ 확정 안내를 받으신 후에는 반드시 "네이버>구매확정" 버튼을 눌러 주시기 바랍니다.★★`,
                type: "text",
            },
        ];
    }

    // 샌딩 모드
    return [];
};
