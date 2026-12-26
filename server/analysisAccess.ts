import { carRequestSchema, readAnalysisRequest, readValidatedRequest, rejectRequest } from "./analysisRequest";
import { cookieName, isSameOrigin, verifyStaffToken } from "./staff";
import type { NextRequest } from "next/server";

const windowMs = 60_000;
const maxRequests = 20;

// 서버 인스턴스 단위로만 유지하며 메시지나 고객 정보는 저장하지 않는다.
export function createAnalysisGuard(requests = new Map<string, number[]>()) {
    return createGuard(readAnalysisRequest, requests);
}

function createGuard<T>(read: (req: Request) => Promise<T | Response>, requests: Map<string, number[]>) {

    return async function guard(req: NextRequest): Promise<T | Response> {
        const staff = verifyStaffToken(req.cookies.get(cookieName)?.value);
        if (!staff) return rejectRequest(401, "직원용 링크로 다시 접속해 주세요.");
        if (!isSameOrigin(req)) return rejectRequest(403, "허용되지 않은 요청입니다.");

        const now = Date.now();
        const recent = (requests.get(staff.digest) ?? []).filter(time => time > now - windowMs);
        if (recent.length >= maxRequests) {
            const retry = Math.ceil((recent[0] + windowMs - now) / 1000);
            return rejectRequest(429, "잠시 후 다시 시도해 주세요.", { "Retry-After": String(retry) });
        }
        recent.push(now);
        requests.set(staff.digest, recent);

        return read(req);
    };
}

const sharedRequests = new Map<string, number[]>();
export const guardAnalysis = createAnalysisGuard(sharedRequests);
export const guardCarAnalysis = createGuard(req => readValidatedRequest(req, carRequestSchema), sharedRequests);
