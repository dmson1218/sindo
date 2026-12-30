import type { CarResult } from "../../utils/car";

export function text(title: string, content: string) {
    return { title, content, type: "text" as const };
}

export function photo(title: string, file: string) {
    return { title, content: `/car/${file}`, type: "image" as const, copyImage: true };
}

export const receipt = text("접수 안내", `예약 건은 정상 접수 되었습니다.

현장에서 어려움 있으시면 해당 카톡으로 연락주세요. 감사합니다 😊`);

export function japanGreeting(region: "간사이" | "나리타" | "하네다", mode: "픽업" | "샌딩", result: CarResult) {
    const monthDay = result.fullDate.slice(5).replace("-", "/");
    const weekday = new Date(result.fullDate).toLocaleDateString("ko-KR", { weekday: "short", timeZone: "UTC" });
    return text("인사말", `안녕하세요, 신도트립입니다.
${monthDay} (${weekday}) ${region} ${mode} 확정 안내드립니다`);
}

export function japanHotel(result: CarResult, suffix: " 숙소앞" | " 숙소 앞") {
    const hotel = /[ぁ-ヿ一-鿿]/u.test(result.dropoffLocation)
        ? result.dropoffLocation
        : result.place?.name || result.dropoffLocation;
    return hotel === "장소 확인 필요" ? hotel : hotel.replace(/\s*숙소\s*앞$/, "") + suffix;
}

export const driverInfo = `◎ 기사님과는 일본어(번역어플)로 소통하시거나, 본 카톡으로 문의주시면 확인 도와드리겠습니다.

◎ 차량 정보는 이용일 1일 전까지 안내 드리겠습니다.`;

export function pickupGuide(picket: boolean) {
    const instructions = picket
        ? `◎ 짐을 찾고 입국장 출구로 나오시면 기사님이 (대표자명) 미팅보드를 들고 대기하고 있습니다.

◎ 기사님과 함께 이동하신 뒤 차량 탑승 지점에서 잠시 대기해 주시기 바랍니다.`
        : `◎ 안내드린 미팅장소에 도착하셔서 본 카톡으로 연락주시면 차량이 미팅장소로 이동합니다.

◎ 미팅장소 도착 후 잠시 대기해 주시기 바랍니다.`;

    return text("미팅 안내", `${instructions} 기사님이 주차장에서 차량을 가져오는 데 최대 약 10분 정도 소요될 수 있습니다.

${driverInfo}`);
}

export const sendingWait = text("20분 무료 대기", "★ 공항 샌딩 차량은 예약하신 미팅 시간으로부터 20분간 무료 대기합니다. ( 무료 대기시간을 초과하여 추가 대기가 필요한 경우에는 30분당 JPY 2,000의 추가요금이 발생하는 점 참고 부탁드립니다. )");

export const pickupWait = photo("90분 무료 대기", "kix-wait.jpeg");
