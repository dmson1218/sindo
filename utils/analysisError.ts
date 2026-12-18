export function analysisError(status: number): string | undefined {
    switch (status) {
        case 401:
            return "관리자에게 받은 유효한 직원용 링크로 다시 접속해 주세요.";
        case 403:
            return "허용되지 않은 요청입니다. 원래 사이트에서 다시 시도해 주세요.";
        case 400:
        case 413:
            return "예약 메시지를 1~8,000자 이내로 입력해 주세요.";
        case 429:
            return "요청이 많습니다. 1분 후 다시 시도해 주세요.";
    }
}
