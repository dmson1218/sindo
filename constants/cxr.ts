import { CheckResult, ProductMode, Region, Section } from "@/types/check";

export const getStepCXR = (mode: ProductMode, region: Region, result: CheckResult): Section[] => {
    if (mode === "입국") {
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
            { title: "사진 1 & 2", content: "/cxr/cxr_a_1.png", type: "image" },
            { title: "사진 1 & 2", content: "/cxr/cxr_a_2.png", type: "image" },
            {
                title: "이용 방법",
                content: `[이용방법]\n입국심사장 들어가는 입구에 (신도트립) 미팅보드 든 직원이 대기하고 있습니다. 직원에게 고객님 성함 말씀하시면 탑승권으로 정보 확인 후 [지정된 패스트트랙 라인]으로 안내 도와드립니다.\n\n★현지 스텝이 확인용 사진 요구시 여권이 아닌 티켓(탑승권)으로 제시 부탁드립니다.`,
                type: "text",
            },
            {
                title: "추천 상품",
                content: `■ ${region} 공항 픽업/샌딩 상품안내\nhttps://smartstore.naver.com/sindotrip/products/9097822099\n\n★ 단독차량 / NO팁 / 지연대기 무료\n\n*주간 깜란/공항인근 기준\n승용(1-2인탑승) : 13,000원\nSUV(3-4인탑승) : 22,000원\n승합(5-10인탑승) : 37,300원\n\n*주간 시내/빈펄 기준\n승용(1-2인탑승) : 23,800원\nSUV(3-4인탑승) : 29,900원\n승합(5-10인탑승) : 48,200원\n\n나트랑 주간이용 (07:00~19:59)\n※ 야간 이용 (20:00~06:59) 시 +5,000원 추가\n\n■ ${region} 추천 상품\n1. ${region}출발 달랏투어 한국어가이드 성인 45,500원~\n2. ${region}출발 무이네 일출/일몰 투어 48,500원~\n\nhttps://m.site.naver.com/1uH0T\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                type: "text",
            },
            { title: "사진 3", content: "/cxr/cxr_a_3.png", type: "image" },
            {
                title: "접수 안내",
                content: `예약 건은 정상 접수 되었습니다.\n현장에서 어려움 있으시면 해당 카톡으로 연락주세요. 감사합니다😊`,
                type: "text",
            },
            {
                title: "구매 확정",
                content: `★★ 확정 안내를 받으신 후에는 반드시 '구매확정' 버튼을 눌러 주시기 바랍니다.★★`,
                type: "text",
            },
            {
                title: "출국 추천",
                content: `📢 7월 18일부터 8월 28일까지는 성수기 혼잡 기간으로 공항 대기 시간이 길어질 수 있습니다.\n\n보다 여유롭고 편안한 출국을 원하신다면 출국 패스트트랙 서비스 이용을 추천드립니다.\n\n▼ 나트랑 출국 패스트트랙\nhttps://m.site.naver.com/2bNji`,
                type: "text",
            },
        ];
    }

    // 출국 모드
    return [
        {
            title: "인사말",
            content: `안녕하세요, 신도트립 입니다.\n"${region} 깜란 공항 출국 패스트트랙" 확정 안내 드립니다.`,
            type: "text",
        },
        {
            title: "확정 정보",
            content: `[${region} 깜란 공항 출국 패스트트랙 확정 안내]\n\n★ 미팅시간 : ${result.meetingDate}, ${result.meetingTime}\n■ 출국정보 : ${result.arrivalDate}, ${result.arrivalTime} (항공편 : ${result.flightNum})\n■ 미팅장소 : 나트랑 깜란공항 2층 출국장 맞은편 D카운터 앞 (사진참조)\n■ 이용인원 : ${result.passengerDisplay}`,
            type: "text",
        },
        { title: "사진 1", content: "/cxr/cxr_d_1.png", type: "image" },
        { title: "사진 2", content: "/cxr/cxr_d_2.png", type: "image" },
        { title: "사진 3", content: "/cxr/cxr_d_3.png", type: "image" },
        {
            title: "(보안 유무) 이용 방법 (보안 X)",
            content: `[이용방법]\n* 개별 체크인과 수화물 부친 후 미팅장소로 이동해주세요.\n* 미팅 후 직원이 에스코트하여 빠른출국 서비스 진행이 됩니다.`,
            type: "text",
        },
        {
            title: "(보안 유무) 이용 방법 (보안 O)",
            content: `[이용방법]\n* 개별 체크인과 수화물 부친 후 미팅장소로 이동해주세요.\n* 미팅 후 직원이 에스코트하여 빠른출국+빠른보안 서비스 진행이 됩니다.`,
            type: "text",
        },
        {
            title: "추가 안내",
            content: `[출국 패스트트랙 추가 안내]\n◇ 안내된 미팅 시간 10분 전부터 대기하며, 수속 시간을 고려해 미팅 시간 이후 10분까지 기다립니다.\n◇ 현지 공항의 혼잡도에 따라 서비스 만족도에 차이가 있을 수 있는 점 양해 부탁드립니다.`,
            type: "text",
        },
        {
            title: "지연/변동 안내",
            content: `[항공편 지연/변동 안내]\n◆ 항공편 지연 또는 미팅 시간보다 일찍 도착하시거나 늦어지실 경우, 사전에 연락 주시면 가능한 범위 내에서 최대한 서비스 시간을 조정하여 도움드리고 있습니다.`,
            type: "text",
        },
        {
            title: "접수 안내",
            content: `문의사항 있으시면 언제든지 연락 바랍니다. 또한 현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다😊`,
            type: "text",
        },
        {
            title: "구매 확정",
            content: `★★ 확정 안내를 받으신 후에는 반드시 '구매확정' 버튼을 눌러 주시기 바랍니다.★★`,
            type: "text",
        },
    ];
};
