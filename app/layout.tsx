import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "신도트립",
    description: "언제나 따뜻하게 고객을 맞이하는 신도국제여행사입니다.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="antialiased">{children}</body>
        </html>
    );
}
