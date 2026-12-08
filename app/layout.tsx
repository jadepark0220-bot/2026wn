import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "우리들의 밸런스 게임",
  description: "함께 웃고, 공감하고, 한 해를 돌아보는 교직원 밸런스 게임"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
