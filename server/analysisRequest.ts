import { z } from "zod";

const maxBytes = 32 * 1024;
const message = z.string().trim().min(1).max(8000);
const messageSchema = z.strictObject({ message }).transform(data => data.message);
export const carRequestSchema = z.strictObject({
    message,
    mode: z.enum(["픽업", "샌딩"]),
    airport: z.enum(["KIX", "NRT", "HND"]).optional(),
});

export function readAnalysisRequest(req: Request) {
    return readValidatedRequest(req, messageSchema);
}

export function rejectRequest(status: number, error: string, headers?: Record<string, string>) {
    return Response.json({ error }, {
        status,
        headers: { "Cache-Control": "no-store", ...headers },
    });
}

export async function readValidatedRequest<T>(req: Request, schema: z.ZodType<T>): Promise<T | Response> {
    const type = req.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (type !== "application/json") {
        return rejectRequest(415, "JSON 요청만 지원합니다.");
    }

    const tooLarge = () => rejectRequest(413, "요청 본문이 너무 큽니다.");
    const invalid = () => rejectRequest(400, "1~8,000자의 예약 메시지를 입력해 주세요.");
    const length = req.headers.get("content-length");
    if (length !== null && !/^\d+$/.test(length)) return invalid();
    if (Number(length) > maxBytes) return tooLarge();
    if (!req.body) return invalid();

    // Content-Length가 없거나 실제 크기와 다른 경우에도 읽는 양을 제한한다.
    const reader = req.body.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0;
    let body = "";
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > maxBytes) {
                void reader.cancel().catch(() => {});
                return tooLarge();
            }
            body += decoder.decode(value, { stream: true });
        }
        body += decoder.decode();
        const parsed = schema.safeParse(JSON.parse(body));
        return parsed.success ? parsed.data : invalid();
    } catch {
        return invalid();
    } finally {
        reader.releaseLock();
    }
}
