import { CheckResult, Region, Section } from "@/types/check";

export const getStepPQC = (
    mode: "입국" | "출국",
    region: Region,
    result: CheckResult,
    // isVip: boolean,
): Section[] => {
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
                content: `★★ 확정 안내를 받으신 후에는 반드시 '구매확정' 버튼을 눌러 주시기 바랍니다.★★`,
                type: "text",
            },
        ];
    }

    return [];
};
