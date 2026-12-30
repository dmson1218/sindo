import { todayInJapan } from "@/utils/japanDate";
import type { NextRequest } from "next/server";
import { guardCarAnalysis } from "@/server/analysisAccess";
import { carResponseFor, validatedResponse } from "@/utils/aiResponse";
import { GoogleGenerativeAI } from "@google/generative-ai";

const airportNames = { KIX: "간사이", NRT: "나리타", HND: "하네다" };
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
    const input = await guardCarAnalysis(req);
    if (input instanceof Response) return input;
    const { message, mode } = input;
    const direction = mode === "샌딩"
        ? "숙소 등 출발지에서 공항으로 이동합니다. departureLocation은 출발 숙소 또는 미팅장소, dropoffLocation은 도착 공항입니다. 날짜와 시간은 숙소 미팅 기준입니다."
        : "공항에서 숙소 등 목적지로 이동합니다. departureLocation은 출발 공항, dropoffLocation은 도착 숙소 또는 목적지입니다. 날짜와 시간은 항공편 도착 기준입니다.";

    const now = new Date();
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    const todayStr = input.airport
        ? todayInJapan(now)
        : `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()} (${days[now.getDay()]})`;

    const model = genAI.getGenerativeModel({
        model: "gemini-3.1-flash-lite",
        systemInstruction: `당신은 여행사 예약 비서입니다. 고객의 픽업/샌딩 신청 메시지에서 정보를 추출하여 JSON으로만 응답합니다.
        오늘 날짜: ${todayStr}
        선택한 예약 유형: ${mode}. ${direction}${input.airport
            ? ` 일본 ${airportNames[input.airport]} 공항 기준입니다. 숙소명에 한국어와 일본어 표기가 함께 있으면 대괄호를 포함하여 두 표기를 모두 유지합니다.`
            : ""}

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
        6. departureLocation(출발지)과 dropoffLocation(도착지)은 분리합니다. 각 장소의 상호명과 주소 전체를 원문대로 추출합니다.
           장소가 숙소 하나뿐이면 선택한 예약 유형에 맞는 칸에 넣습니다. 누락된 장소는 빈 문자열로 두고 반대편 장소를 복사하거나 추측하지 않습니다.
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
      "departureLocation": "string",
      "dropoffLocation": "string",
      "passengerCount": number,
      "luggageInfo": "string"
    }`;

    return validatedResponse(carResponseFor(mode), async () => {
        const result = await model.generateContent(prompt);
        return result.response.text();
    });
}
