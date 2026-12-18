import { createHash, randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const origin = new URL(process.argv[2] || "http://localhost:3000");
if (origin.protocol !== "https:" && !(origin.protocol === "http:" && origin.hostname === "localhost")) {
    throw new Error("운영 및 Preview 주소에는 HTTPS를 사용하세요.");
}
const token = randomBytes(32).toString("base64url");
const digest = createHash("sha256").update(token).digest("hex");
const expires = Date.now() + 30 * 24 * 60 * 60 * 1000;
const filename = `.env.staff-${randomBytes(6).toString("hex")}`;
const link = new URL("/access", origin);
link.hash = token;
writeFileSync(filename, [
    `# 직원에게 개별 전달할 주소 (만료일 ${new Date(expires).toISOString()})`,
    `# ${link.href}`,
    `STAFF_LINKS=${JSON.stringify({ [digest]: expires })}`,
    "",
].join("\n"), { mode: 0o600, flag: "wx" });
console.log(`직원용 링크와 서버 설정을 ${filename}에 저장했습니다. 이 파일을 공유하거나 커밋하지 마세요.`);
