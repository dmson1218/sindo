import { ParsedData } from "@/types/check";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
    const { message } = await req.json();

    const now = new Date();
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    const todayStr = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()} (${days[now.getDay()]})`;

    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction: `당신은 여행사 예약 비서입니다. 고객 메시지에서 정보를 추출하여 JSON으로만 응답합니다.
        오늘 날짜: ${todayStr}

        추출 규칙:
        1. flightNum: 영문 대문자, 숫자는 3~4자리 정규화 (예: LJ87 -> LJ087, TW38 -> TW038)
        2. passengers: 
           - name: 영문 대문자 (성/이름 구분 없이 전체)
           - kor: 한글 이름 (성함)
           - birth: 숫자만 추출 (YYMMDD 또는 YYYYMMDD)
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

        if (birth.length === 6) {
            const yy = parseInt(birth.substring(0, 2));
            const mm = birth.substring(2, 4);
            const dd = birth.substring(4, 6);
            const year = yy > 30 ? `19${yy}` : `20${yy}`;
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

    const dateObj = new Date(rawData.fullDate);
    const arrivalDate = `${dateObj.getMonth() + 1}/${dateObj.getDate()} (${days[dateObj.getDay()]})`;

    const finalData: ParsedData = {
        arrivalDate,
        fullDate: rawData.fullDate,
        flightNum: rawData.flightNum,
        arrivalTime: rawData.arrivalTime,
        bookerName: rawData.bookerName || processedPassengers[0]?.name || "예약자",
        passengerCount: processedPassengers.length,
        passengers: processedPassengers,
        passengerDisplay: `${processedPassengers.length}명 (${rawData.passengers[0]?.kor || "고객"}님${processedPassengers.length > 1 ? ` 외 ${processedPassengers.length - 1}명` : ""})`,
    };

    return Response.json(finalData);
}
