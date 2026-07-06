import { CheckResult, ProductMode, Region, Section } from "@/types/check";

export const getStepSGN = (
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
                { title: "사진 1", content: "/sgn/sgn_vip_a_1.png", type: "image" },
                { title: "사진 2 & 3", content: "/sgn/sgn_a_2.png", type: "image" },
                { title: "사진 2 & 3", content: "/sgn/sgn_a_3.png", type: "image" },
                {
                    title: "이용 방법",
                    content: `[개별 입국 이용방법]\n호치민 입국심사장 들어가는 입구에 [대표자명] 미팅보드 든 직원이 대기하고 있습니다. 직원에게 고객님 성함 말씀하시면 탑승권으로 정보 확인 후, "출입국 직원"에게 안내 드립니다. "출입국 직원"이 고객님과 동행하여 빠르게 입국 수속을 마무리해 드립니다.\n\n★현지 스텝이 확인용 사진 요구시 여권이 아닌 티켓(탑승권)으로 제시 부탁드립니다.`,
                    type: "text",
                },
                {
                    title: "추가 안내",
                    content: `[추가안내]\n현지공항사정으로 예고없이 패스트트랙 서비스가 일시중지되는 사례가 간혹 있습니다. 이 경우 일반 입국심사대를 통해 입국해주세요. 이후[카톡채널>신도트립]으로 간략한 사유와 환불요청하시면 확인 절차 후 전액 환불해드립니다.`,
                    type: "text",
                },
                {
                    title: "추천 상품",
                    content: `🔷 호치민 공항 픽업/샌딩 상품안내\nhttps://m.smartstore.naver.com/sindotrip/products/9782576162\n\n🚗 단독차량 / NO팁 / 지연대기 무료\n\n▶ 주간 1/3/5/10군/고법/떤푸\n승용차(1-2인) : 22,600원\nSUV(1-4인) : 26,300원\n승합차(5-10인) : 55,600원\n\n· 주간이용 (07:00~19:59)\n· 야간이용 (20:00~06:59) 시 +7,000원 추가\n\n▽ 호치민 추천 상품\n1. 호치민 출국 패스트트랙 (1인 43,000원)\n2. 호치민 차량 렌트 6시간 10시간 (75,000원~)\n3. 호치민출발 무이네 일출/일몰 투어 (48,500원~)\n\nhttps://m.site.naver.com/1uH0x\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                    type: "text",
                },
                {
                    title: "접수 안내",
                    content: `예약 건은 (개별 입국 패스트트랙)으로 정상 접수 되었습니다.\n\n문의사항 있으시면 언제든지 연락 바랍니다. 또한 현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다. 😄`,
                    type: "text",
                },
                {
                    title: "구매 확정",
                    content: `★★ 확정 안내를 받으신 후에는 반드시 '구매확정' 버튼을 눌러 주시기 바랍니다.★★`,
                    type: "text",
                },
                {
                    title: "출국 추천",
                    content: `📢 7월 18일부터 8월 28일까지는 성수기 혼잡 기간으로 공항 대기 시간이 길어질 수 있습니다.\n\n보다 여유롭고 편안한 출국을 원하신다면 출국 패스트트랙 서비스 이용을 추천드립니다.\n\n▼ 호치민 출국 패스트트랙\nhttps://m.site.naver.com/2bNjR`,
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
                { title: "사진 1", content: "/sgn/sgn_a_1.png", type: "image" },
                { title: "사진 2 & 3", content: "/sgn/sgn_a_2.png", type: "image" },
                { title: "사진 2 & 3", content: "/sgn/sgn_a_3.png", type: "image" },
                {
                    title: "이용 방법",
                    content: `[일반 라인 이용방법]\n호치민 입국심사장 들어가는 입구에 (신도트립) 미팅보드 든 직원이 대기하고 있습니다. 직원에게 고객님 성함 말씀하시면 탑승권으로 정보 확인 후 지정된 패스트트랙 라인으로 안내 도와드립니다.\n\n★현지 스텝이 확인용 사진 요구시 여권이 아닌 티켓(탑승권)으로 제시 부탁드립니다.`,
                    type: "text",
                },
                {
                    title: "추가 안내",
                    content: `[추가안내]\n현지공항사정으로 예고없이 패스트트랙 서비스가 일시중지되는 사례가 간혹 있습니다. 이 경우 일반 입국심사대를 통해 입국해주세요. 이후[카톡채널>신도트립]으로 간략한 사유와 환불요청하시면 확인 절차 후 전액 환불해드립니다.`,
                    type: "text",
                },
                {
                    title: "추천 상품",
                    content: `🔷 호치민 공항 픽업/샌딩 상품안내\nhttps://m.smartstore.naver.com/sindotrip/products/9782576162\n\n🚗 단독차량 / NO팁 / 지연대기 무료\n\n▶ 주간 1/3/5/10군/고법/떤푸\n승용차(1-2인) : 22,600원\nSUV(1-4인) : 26,300원\n승합차(5-10인) : 55,600원\n\n· 주간이용 (07:00~19:59)\n· 야간이용 (20:00~06:59) 시 +7,000원 추가\n\n▽ 호치민 추천 상품\n1. 호치민 출국 패스트트랙 (1인 43,000원)\n2. 호치민 차량 렌트 6시간 10시간 (75,000원~)\n3. 호치민출발 무이네 일출/일몰 투어 (48,500원~)\n\nhttps://m.site.naver.com/1uH0x\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                    type: "text",
                },
                {
                    title: "접수 안내",
                    content: `예약 건은 (일반 입국 패스트트랙)으로 정상 접수 되었습니다.\n\n문의사항 있으시면 언제든지 연락 바랍니다. 또한 현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다. 😄`,
                    type: "text",
                },
                {
                    title: "구매 확정",
                    content: `★★ 확정 안내를 받으신 후에는 반드시 '구매확정' 버튼을 눌러 주시기 바랍니다.★★`,
                    type: "text",
                },
                {
                    title: "출국 추천",
                    content: `📢 7월 18일부터 8월 28일까지는 성수기 혼잡 기간으로 공항 대기 시간이 길어질 수 있습니다.\n\n보다 여유롭고 편안한 출국을 원하신다면 출국 패스트트랙 서비스 이용을 추천드립니다.\n\n▼ 호치민 출국 패스트트랙\nhttps://m.site.naver.com/2bNjR`,
                    type: "text",
                },
            ];
        }
    }

    return [
        {
            title: "인사말",
            content: `안녕하세요, 신도트립 입니다.\n"${region} 출국 패스트트랙" 확정 안내 드립니다.`,
            type: "text",
        },
        {
            title: "확정 정보",
            content: `[${region} 탄손누트 출국 패스트트랙 확정 안내]\n\n★ 미팅시간 : ${result.meetingDate}, ${result.meetingTime}\n■ 출국정보 : ${result.arrivalDate}, ${result.arrivalTime} (항공편 : ${result.flightNum})\n■ 미팅장소 : 출국장 E카운터와 F카운터의 중간 (사진참고)\n■ 이용인원 : ${result.passengerDisplay}`,
            type: "text",
        },
        { title: "사진 1", content: "/sgn/sgn_d_1.png", type: "image" },
        { title: "사진 2 & 3", content: "/sgn/sgn_d_2.png", type: "image" },
        { title: "사진 2 & 3", content: "/sgn/sgn_d_3.png", type: "image" },
        {
            title: "이용 방법",
            content: `[이용방법]\n① 개별 체크인과 수화물 부친 후 미팅장소로 이동해주세요.\n② 미팅 후 직원이 에스코트하여 빠른출국+빠른보안 서비스 진행이 됩니다.`,
            type: "text",
        },
        {
            title: "추가 안내",
            content: `[출국 패스트트랙 추가 안내]\n◇ 안내된 미팅 시간 10분 전부터 대기하며, 수속 시간을 고려해 미팅 시간 이후 10분까지 기다립니다.\n◇ 현지 공항의 보안 등급 강화 등의 사유로 인해 빠른 보안 심사 서비스가 일시 중단될 수 있는 점 이용에 참고 부탁드립니다.\n◇ 현지 공항의 혼잡도에 따라 서비스 만족도에 차이가 있을 수 있는 점 양해 부탁드립니다.`,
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
