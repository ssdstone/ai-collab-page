import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI 合作网页生成器",
  description: "输入甲乙方信息，自动生成专属 AI 合作网页",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
