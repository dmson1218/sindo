export const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        } else {
            const textArea = document.createElement("textarea");
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            const success = document.execCommand("copy");
            document.body.removeChild(textArea);
            return success;
        }
    } catch (err) {
        console.error("복사 실패:", err);
        return false;
    }
};

// 브라우저 클립보드에서 지원하는 PNG로 원본 크기를 유지해 복사한다.
async function imageAsPng(src: string): Promise<Blob> {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("이미지 변환 실패");
    context.drawImage(image, 0, 0);
    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG 변환 실패")), "image/png");
    });
}

export async function copyImageToClipboard(src: string): Promise<boolean> {
    try {
        if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") return false;
        await navigator.clipboard.write([new ClipboardItem({ "image/png": imageAsPng(src) })]);
        return true;
    } catch {
        return false;
    }
}
