import { CheckResult, ProductMode, Region, Section } from "@/types/check";

export const getStepDAD = (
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
                { title: "사진 1", content: "/dad/dad_a_1.png", type: "image" },

                { title: "사진 2 & 3", content: "/dad/dad_a_2.png", type: "image" },
                { title: "사진 2 & 3", content: "/dad/dad_a_3.png", type: "image" },
                {
                    title: "이용 방법",
                    content: `[개별 입국 이용방법]\n안내드린 미팅장소에 [대표자명] 미팅보드 든 직원이 대기하고 있습니다. 직원에게 고객님 성함 말씀하시면 탑승권으로 정보 확인 후, "출입국 직원"에게 안내 드립니다. "출입국 직원"이 고객님과 동행하여 빠르게 입국 수속을 마무리해 드립니다.`,
                    type: "text",
                },
                {
                    title: "추가 안내",
                    content: `[추가안내]\n현지공항사정으로 예고없이 패스트트랙 서비스가 일시중지되는 사례가 간혹 있습니다.이 경우 일반 입국심사대를 통해 입국해주세요. 이후[카톡채널>신도트립]으로 간략한 사유와 환불요청하시면 확인 절차 후 전액 환불해드립니다.`,
                    type: "text",
                },
                { title: "사진 4", content: "/cxr/cxr_a_3.png", type: "image" },
                {
                    title: "추천 상품",
                    content: `■ ${region} 공항 픽업/샌딩 상품안내\nhttps://m.site.naver.com/2fMPi\n\n🚗 단독차량 / NO팁 / 지연대기 무료\n🚗 야간 추가금 없음\n\n▶ 다낭 시내 기준\n승용(1-2인) : 10,500원\nSUV(3-4인) : 20,200원\n승합(5-9인) : 33,600원\n\n■  다낭 인기 상품\n1. 다낭 출국 패스트트랙 (1인 아동 4,300원/성인 19,200원~)\n2. 단독 다낭 체크아웃 투어 (1인 58,000원)\n3. 다낭 렌트투어 (1대 45,000원 ~)\n\nhttps://m.site.naver.com/1uGVi\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                    type: "text",
                },
                {
                    title: "접수 안내",
                    content: `예약 건은 [다낭 입국 패스트트랙 - 개별 입국 서비스] 로 정상 접수 되었습니다.\n\n문의사항 및 현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다😄`,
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
                { title: "사진 1", content: "/dad/dad_a_1.png", type: "image" },

                { title: "사진 2 & 3", content: "/dad/dad_a_2.png", type: "image" },
                { title: "사진 2 & 3", content: "/dad/dad_a_3.png", type: "image" },
                {
                    title: "이용 방법",
                    content: `[이용방법]\n입국장 입구에 도착하시면 (대표자명) 미팅보드 든 직원이 대기하고 있습니다. 직원에게 고객님 성함 말씀하시면 탑승권으로 정보 확인 후 지정된 패스트트랙 라인으로 안내 도와드립니다.\n\n★현지 스텝이 확인용 사진 요구시 여권이 아닌 티켓(탑승권)으로 제시 부탁드립니다.`,
                    type: "text",
                },
                {
                    title: "추가 안내",
                    content: `[추가안내]\n현지공항사정으로 예고없이 패스트트랙 서비스가 일시중지되는 사례가 간혹 있습니다.이 경우 일반 입국심사대를 통해 입국해주세요. 이후[카톡채널>신도트립]으로 간략한 사유와 환불요청하시면 확인 절차 후 전액 환불해드립니다.`,
                    type: "text",
                },
                { title: "사진 4", content: "/cxr/cxr_a_3.png", type: "image" },
                {
                    title: "추천 상품",
                    content: `■ ${region} 공항 픽업/샌딩 상품안내\nhttps://m.site.naver.com/2fMPi\n\n🚗 단독차량 / NO팁 / 지연대기 무료\n🚗 야간 추가금 없음\n\n▶ 다낭 시내 기준\n승용(1-2인) : 10,500원\nSUV(3-4인) : 20,200원\n승합(5-9인) : 33,600원\n\n■  다낭 인기 상품\n1. 다낭 출국 패스트트랙 (1인 아동 4,300원/성인 19,200원~)\n2. 단독 다낭 체크아웃 투어 (1인 58,000원)\n3. 다낭 렌트투어 (1대 45,000원 ~)\n\nhttps://m.site.naver.com/1uGVi\n\n위 링크 통해 다양한 상품을 확인할 수 있습니다.`,
                    type: "text",
                },
                {
                    title: "접수 안내",
                    content: `예약 건은 정상 접수 되었습니다.\n\n현장에서 어려움 있으시면 해당 카톡으로 연락주세요. 감사합니다😊`,
                    type: "text",
                },
            ];
        }
    }

    // 출국 모드
    return [
        {
            title: "인사말",
            content: `안녕하세요, 신도트립 입니다.\n"${region} 출국 패스트트랙" 확정 안내 드립니다.`,
            type: "text",
        },
        {
            title: "확정 정보",
            content: `[${region} 출국 패스트트랙 확정 안내]\n\n★ 미팅시간 : ${result.meetingDate}, ${result.meetingTime}\n■ 출국정보 : ${result.arrivalDate}, ${result.arrivalTime} (항공편 : ${result.flightNum})\n■ 미팅장소 : 다낭 국제공항 수속카운터 (1-27) 앞\n■ 이용인원 : ${result.passengerDisplay}`,
            type: "text",
        },
        { title: "사진 1", content: "/dad/dad_d_1.png", type: "image" },
        { title: "사진 2", content: "/dad/dad_d_2.png", type: "image" },
        {
            title: "(보안 유무) 이용 방법 (보안 X)",
            content: `[이용방법]\n① 개별 체크인과 수화물 부친 후 미팅장소로 이동해주세요.\n② 미팅 후 직원이 에스코트하여 빠른출국 서비스 진행이 됩니다.`,
            type: "text",
        },
        {
            title: "(보안 유무) 이용 방법 (보안 O)",
            content: `[이용방법]\n① 개별 체크인과 수화물 부친 후 미팅장소로 이동해주세요.\n② 미팅 후 직원이 에스코트하여 빠른출국+빠른보안 서비스 진행이 됩니다.`,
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
            title: "(보안 유무) 접수 안내 (보안 X)",
            content: `* 출국 패스트트랙은 빠른세관(보안검색대)서비스 불포함으로 접수 되었습니다.\n\n현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다😊`,
            type: "text",
        },
        {
            title: "(보안 유무) 접수 안내 (보안 O)",
            content: `* 출국 패스트트랙은 빠른세관(보안검색대)서비스 포함으로 접수 되었습니다.\n\n현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다😊`,
            type: "text",
        },
    ];
};
