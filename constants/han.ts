import { CheckResult, ProductMode, Region, Section } from "@/types/check";

export const getStepHAN = (
    mode: ProductMode,
    region: Region,
    result: CheckResult,
    isVip: boolean,
): Section[] => {
    if (mode === "입국") {
        if (isVip) {
            return [
                {
                    title: "인사말",
                    content: `안녕하세요, 신도트립 입니다.\n"${region} 입국 패스트트랙" 확정 안내 드립니다.`,
                    type: "text",
                },
                {
                    title: "확정 정보",
                    content: `[${region} 입국 패스트트랙 확정 안내]\n베트남 도착일 : ${result.arrivalDate}\n항공편명 : ${result.flightNum}, ${result.arrivalTime}\n이용인원 : ${result.passengerDisplay}`,
                    type: "text",
                },
                { title: "사진 1", content: "/han/han_a_1.png", type: "image" },
                {
                    title: "추가 안내",
                    content: `[추가안내]\n현지공항사정으로 예고없이 패스트트랙 서비스가 일시중지되는 사례가 간혹 있습니다.이 경우 일반 입국심사대를 통해 입국해주세요. 이후[카톡채널>신도트립]으로 간략한 사유와 환불요청하시면 확인 절차 후 전액 환불해드립니다.`,
                    type: "text",
                },
                { title: "사진 2", content: "/han/han_a_2.png", type: "image" },
                {
                    title: "이용 방법",
                    content: `[고급 라인 이용방법]\n무빙워크 타고 이동하시면 우측 입국심사장 들어가기 직전에 [대표자명] 미팅보드 든 직원이 대기하고 있습니다. 직원에게 고객님 성함 말씀하시면 탑승권으로 정보 확인 후, "출입국 직원"에게 안내 드립니다. "출입국 직원"이 고객님과 동행하여 빠르게 입국 수속을 마무리해 드립니다.\n\n★현지 스텝이 확인용 사진 요구시 여권이 아닌 티켓(탑승권)으로 제시 부탁드립니다.`,
                    type: "text",
                },
                {
                    title: "(주간 or 야간) 주간",
                    content: `■ 하노이 공항 픽업/샌딩 상품안내\nhttps://smartstore.naver.com/sindotrip/products/9783453595\n\n★ 단독차량 / NO팁 / 지연대기 무료\n\n*시내 주간 기준\n승용(1-2인) : 17,000원\nSUV(3-4인) : 25,700원\n승합(5-10인) : 39,100원\n\n▽ 하노이 추천 상품\n하노이 출국 패스트트랙 보안검색대포함 (1인 38,000원)\n하노이 차량 렌트 6시간 10시간 (75,000원~)\nhttps://m.site.naver.com/1uGXN\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                    type: "text",
                },
                {
                    title: "(주간 or 야간) 야간",
                    content: `■ 하노이 공항 픽업/샌딩 상품안내\nhttps://smartstore.naver.com/sindotrip/products/9783453595\n\n★ 단독차량 / NO팁 / 지연대기 무료\n\n*시내 주간 기준\n승용(1-2인) : 24,000원\nSUV(3-4인) : 28,000원\n승합(5-10인) : 39,000원\n\n▽ 하노이 추천 상품\n하노이 출국 패스트트랙 보안검색대포함 (1인 44,000원)\n하노이 차량 렌트 6시간 10시간 (75,000원~)\nhttps://m.site.naver.com/1uGXN\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                    type: "text",
                },
                {
                    title: "접수 안내",
                    content: `예약 건은 [하노이 입국 패스트트랙 - 개별 입국 서비스] 로 정상 접수 되었습니다.\n\n현장에서 어려움 있으시면 해당 카톡으로 연락주세요. 감사합니다 😊`,
                    type: "text",
                },
                {
                    title: "구매 확정",
                    content: `★★ 확정 안내를 받으신 후에는 반드시 '구매확정' 버튼을 눌러 주시기 바랍니다.★★`,
                    type: "text",
                },
            ];
        } else {
            return [
                {
                    title: "인사말",
                    content: `안녕하세요, 신도트립 입니다.\n"${region} 입국 패스트트랙" 확정 안내 드립니다.`,
                    type: "text",
                },
                {
                    title: "확정 정보",
                    content: `[${region} 입국 패스트트랙 확정 안내]\n베트남 도착일 : ${result.arrivalDate}\n항공편명 : ${result.flightNum}, ${result.arrivalTime}\n이용인원 : ${result.passengerDisplay}`,
                    type: "text",
                },
                { title: "사진 1", content: "/han/han_a_1.png", type: "image" },
                {
                    title: "추가 안내",
                    content: `[추가안내]\n현지공항사정으로 예고없이 패스트트랙 서비스가 일시중지되는 사례가 간혹 있습니다.이 경우 일반 입국심사대를 통해 입국해주세요. 이후[카톡채널>신도트립]으로 간략한 사유와 환불요청하시면 확인 절차 후 전액 환불해드립니다.`,
                    type: "text",
                },
                { title: "사진 2", content: "/han/han_a_2.png", type: "image" },
                {
                    title: "이용 방법",
                    content: `[이용방법]\n무빙워크 타고 이동하시면 우측 입국심사장 들어가기 직전에 (대표자 영문명) 미팅보드 든 직원이 대기하고 있습니다. 직원에게 성함 말씀하시면 탑승권으로 정보 확인 후 지정된 패스트트랙 라인으로 안내 도와드립니다.\n\n★현지 스텝이 확인용 사진 요구시 여권이 아닌 티켓(탑승권)으로 제시 부탁드립니다.`,
                    type: "text",
                },
                {
                    title: "(주간 or 야간) 주간",
                    content: `■ 하노이 공항 픽업/샌딩 상품안내\nhttps://smartstore.naver.com/sindotrip/products/9783453595\n\n★ 단독차량 / NO팁 / 지연대기 무료\n\n*시내 주간 기준\n승용(1-2인) : 17,000원\nSUV(3-4인) : 21,000원\n승합(5-10인) : 32,000원\n\n▽ 하노이 추천 상품\n하노이 출국 패스트트랙 보안검색대포함 (1인 44,000원)\n하노이 차량 렌트 6시간 10시간 (75,000원~)\nhttps://m.site.naver.com/1uGXN\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                    type: "text",
                },
                {
                    title: "(주간 or 야간) 야간",
                    content: `■ 하노이 공항 픽업/샌딩 상품안내\nhttps://smartstore.naver.com/sindotrip/products/9783453595\n\n★ 단독차량 / NO팁 / 지연대기 무료\n\n*시내 주간 기준\n승용(1-2인) : 24,000원\nSUV(3-4인) : 28,000원\n승합(5-10인) : 39,000원\n\n▽ 하노이 추천 상품\n하노이 출국 패스트트랙 보안검색대포함 (1인 44,000원)\n하노이 차량 렌트 6시간 10시간 (75,000원~)\nhttps://m.site.naver.com/1uGXN\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                    type: "text",
                },
                {
                    title: "접수 안내",
                    content: `예약 건은 정상 접수 되었습니다.\n\n현장에서 어려움 있으시면 해당 카톡으로 연락주세요. 감사합니다 😊`,
                    type: "text",
                },
                {
                    title: "구매 확정",
                    content: `★★ 확정 안내를 받으신 후에는 반드시 '구매확정' 버튼을 눌러 주시기 바랍니다.★★`,
                    type: "text",
                },
            ];
        }
    }

    // 출국 모드
    return [];
};
