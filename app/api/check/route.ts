import { ParsedData } from "@/types/check";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
    const { message } = await req.json();

    const now = new Date();
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    const todayStr = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()} (${days[now.getDay()]})`;

    const model = genAI.getGenerativeModel({
        model: "gemini-3.1-flash-lite",
        systemInstruction: `당신은 여행사 예약 비서입니다. 고객 메시지에서 정보를 추출하여 JSON으로만 응답합니다.
        오늘 날짜: ${todayStr}

        추출 규칙:
        1. flightNum (항공편명 정규화 규칙):
            - [항공사코드 2자리 대문자] + [숫자 부분]으로 구성합니다.
            - 숫자 부분 가이드:
                - 숫자 앞부분에 불필요한 '0'이 있다면 모두 제거합니다. (예: RS0527 -> RS527, TW0038 -> TW38)
                - 위 단계 후, 숫자가 1~2자리라면 앞에 '0'을 하나만 붙여서 '3자리'로 만듭니다. (예: TW38 -> TW038, KE1 -> KE001)
                - 숫자가 4자리라면 그대로 사용합니다. (예: 7C2303 -> 7C2303)
                - 결과적으로 숫자는 반드시 3자리 또는 4자리가 되어야 합니다.
        2. passengers: 
            - name: 영문 대문자 (성/이름 구분 없이 전체)
            - kor: 한글 이름 (성함)
            - birth: 오직 숫자만 추출 (주민번호 앞자리 YYMMDD 또는 YYYYMMDD 형태 원본 그대로 추출하며, 임의로 변환하거나 앞에 0을 추가하여 연도를 변경하지 말 것.)
        3. arrivalTime: 24시간 형식 (HH:mm)
        4. fullDate: 연도 미기재 시 오늘 기준 가장 가까운 미래로 추론 (YYYY-MM-DD)`,
        generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
        },
    });

    const prompt = `메시지: "${message}" 
    반드시 이 구조의 JSON으로 응답: {"fullDate": "string", "flightNum": "string", "arrivalTime": "string", "passengers": [{"name": "string", "birth": "string", "kor": "string"}], "bookerName": "string"}`;

    const result = await model.generateContent(prompt);
    const rawData = JSON.parse(result.response.text());

    const processedPassengers = rawData.passengers.map((p: { name: string; birth: string }) => {
        let birth = p.birth.replace(/[^0-9]/g, "");
        console.log(birth);
        if (birth.length === 6) {
            const yy = birth.substring(0, 2);
            const mm = birth.substring(2, 4);
            const dd = birth.substring(4, 6);
            const year = parseInt(yy) > 30 ? `19${yy}` : `20${yy}`;
            birth = `${dd}-${mm}-${year}`;
        } else if (birth.length === 8) {
            const yyyy = birth.substring(0, 4);
            const mm = birth.substring(4, 6);
            const dd = birth.substring(6, 8);
            birth = `${dd}-${mm}-${yyyy}`;
        }

        return {
            name: p.name.trim().toUpperCase(),
            birth: birth,
        };
    });

    const [arrHour, arrMin] = rawData.arrivalTime.split(":").map(Number);
    const meetingDateObj = new Date(rawData.fullDate);
    meetingDateObj.setHours(arrHour - 2, arrMin); // 2시간 전 설정 (자동으로 전날 보정됨)

    const meetingDate = `${meetingDateObj.getMonth() + 1}/${meetingDateObj.getDate()} (${days[meetingDateObj.getDay()]})`;
    const meetingTime = meetingDateObj.toTimeString().substring(0, 5); // HH:mm 형식

    const dateObj = new Date(rawData.fullDate);
    const arrivalDate = `${dateObj.getMonth() + 1}/${dateObj.getDate()} (${days[dateObj.getDay()]})`;

    const finalData: ParsedData = {
        arrivalDate,
        fullDate: rawData.fullDate,
        flightNum: rawData.flightNum,
        arrivalTime: rawData.arrivalTime,
        meetingDate: meetingDate,
        meetingTime: meetingTime,
        bookerName: rawData.bookerName || processedPassengers[0]?.name || "예약자",
        passengerCount: processedPassengers.length,
        passengers: processedPassengers,
        passengerDisplay: `${processedPassengers.length}명 (${rawData.passengers[0]?.kor || "고객"}님${processedPassengers.length > 1 ? ` 외 ${processedPassengers.length - 1}명` : ""})`,
    };

    return Response.json(finalData);
}
