import { CheckResult, ProductMode, Region, Section } from "@/types/check";

export const getStepPQC = (mode: ProductMode, region: Region, result: CheckResult): Section[] => {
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
            { title: "사진 1", content: "/pqc/pqc_a_1.png", type: "image" },
            { title: "사진 2", content: "/pqc/pqc_a_2.png", type: "image" },
            {
                title: "이용 방법",
                content: `[이용방법]\n공항 내 입국장 도착 후, 에스컬레이터 복도 끝에 (대표자 영문명) 미팅보드 든 직원이 대기하고 있습니다. 직원에게 고객님 성함 말씀하시면 탑승권으로 정보 확인 후 VIP 라인으로 안내 도와드립니다.\n\n★현지 스텝이 확인용 사진 요구시 여권이 아닌 티켓(탑승권)으로 제시 부탁드립니다.`,
                type: "text",
            },
            {
                title: "접수 안내",
                content: `예약 건은 정상 접수 되었습니다.\n\n현장에서 어려움 있으시면 해당 카톡으로 연락주세요. 감사합니다😊`,
                type: "text",
            },
            {
                title: "구매 확정",
                content: `★★ 확정 안내를 받으신 후에는 반드시 "네이버>구매확정" 버튼을 눌러 주시기 바랍니다.★★`,
                type: "text",
            },
        ];
    }

    return [
        {
            title: "인사말",
            content: `안녕하세요, 신도트립 입니다.\n"${region} 출국 패스트트랙" 확정 안내 드립니다.`,
            type: "text",
        },
        {
            title: "확정 정보",
            content: `[${region} 국제 공항 출국 패스트트랙 확정 안내]\n\n★ 미팅시간 : ${result.meetingDate}, ${result.meetingTime}\n■ 출국정보 : ${result.arrivalDate}, ${result.arrivalTime} (항공편 : ${result.flightNum})\n■ 미팅장소 : 푸꾸옥 국제공항 2층 출국장 36번 카운터 옆 출국심사대 앞\n■ 이용인원 : ${result.passengerDisplay}`,
            type: "text",
        },
        { title: "사진 1", content: "/pqc/pqc_d_1.png", type: "image" },
        { title: "사진 2", content: "/pqc/pqc_d_2.png", type: "image" },
        {
            title: "이용 방법",
            content: `[이용방법]\n① 개별 체크인과 수화물 부친 후 미팅장소로 이동해주세요.\n② 미팅 후 직원이 에스코트하여 빠른출국 서비스 진행이 됩니다.`,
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
            content: `예약 건은 정상 접수 되었습니다.\n문의사항 있으시면 언제든지 연락 바랍니다. 또한 현장에서 어려움 있으시면 해당채널로 연락주세요. 감사합니다😊`,
            type: "text",
        },
        {
            title: "구매 확정",
            content: `★★ 확정 안내를 받으신 후에는 반드시 "네이버>구매확정" 버튼을 눌러 주시기 바랍니다.★★`,
            type: "text",
        },
    ];
};
