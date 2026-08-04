import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "칭찬별 경매장",
  description: "칭찬스티커로 참여하는 어린이 선물 경매",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
