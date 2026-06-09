import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
    const { message } = await req.json();

    const now = new Date();
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    const todayStr = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()} (${days[now.getDay()]})`;

    const model = genAI.getGenerativeModel({
        model: "gemini-3.1-flash-lite",
        systemInstruction: `당신은 여행사 예약 비서입니다. 고객의 픽업/샌딩 신청 메시지에서 정보를 추출하여 JSON으로만 응답합니다.
        오늘 날짜: ${todayStr}

        추출 및 정규화 규칙:
        1. flightNum (항공편명 정규화 규칙):
            - [항공사코드 2자리 대문자] + [숫자 부분]으로 구성합니다.
            - 숫자 부분 가이드:
                - 숫자 앞부분에 불필요한 '0'이 있다면 모두 제거합니다. (예: RS0527 -> RS527, TW0038 -> TW38)
                - 위 단계 후, 숫자가 1~2자리라면 앞에 '0'을 하나만 붙여서 '3자리'로 만듭니다. (예: TW38 -> TW038, KE1 -> KE001)
                - 결과적으로 숫자는 반드시 3자리 또는 4자리가 되어야 합니다.
        2. arrivalTime: 24시간 형식 (HH:mm). (예: 23:30)
        3. fullDate: 연도 미기재 시 오늘 기준 가장 가까운 미래로 추론 (YYYY-MM-DD).
        4. bookerName: 대표자 한글 성함 추출.
        5. bookerEngName: 대표자 영문 이름 추출 ('성/이름' 형식으로 전체 대문자)
        6. dropoffLocation: 주소 전체(상호명, 도로명, 한자/현지 주소 포함)를 추출. 임의 추출하지 말고 고객이 입력한 내용을 최대한 반영하여 정확히 추출할 것.
        7. luggageInfo: 캐리어 개수와 사이즈 정보를 포함하여 추출.
        8. passengerCount: 숫자만 추출.`,
        generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
        },
    });

    const prompt = `메시지: "${message}" 
    반드시 이 구조의 JSON으로 응답: 
    {
      "fullDate": "string", 
      "flightNum": "string", 
      "arrivalTime": "string", 
      "bookerName": "string",
      "bookerEngName": "string",
      "dropoffLocation": "string",
      "passengerCount": number,
      "luggageInfo": "string",
    }`;

    try {
        const result = await model.generateContent(prompt);
        const rawData = JSON.parse(result.response.text());

        // 날짜 객체 생성
        const dateObj = new Date(rawData.fullDate);
        const arrivalDate = `${dateObj.getMonth() + 1}/${dateObj.getDate()} (${days[dateObj.getDay()]})`;

        // 미팅 시간 계산 (도착 2시간 전 등 기존 로직 유지 가능)
        // 여기서는 타이베이 픽업 특성에 맞춰 필요한 데이터만 가공합니다.

        const finalData = {
            arrivalDate,
            fullDate: rawData.fullDate,
            flightNum: rawData.flightNum,
            arrivalTime: rawData.arrivalTime,
            bookerName: rawData.bookerName || "예약자",
            bookerEngName: rawData.bookerEngName || "BOOKER",
            dropoffLocation: rawData.dropoffLocation,
            passengerCount: rawData.passengerCount,
            luggageInfo: rawData.luggageInfo,
            passengers: rawData.passengers,
            passengerDisplay: `${rawData.passengerCount}명`,
        };

        return Response.json(finalData);
    } catch (error) {
        console.error("Gemini 분석 오류:", error);
        return Response.json({ error: "분석 실패" }, { status: 500 });
    }
}
