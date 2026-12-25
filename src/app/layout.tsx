import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { BackgroundRenderer } from "@/components/BackgroundRenderer";
import { SeasonalExperience } from "@/components/SeasonalExperience";
import "./globals.css";
import "./ui-system.css";
import "./record.css";
import "./restoration.css";
import "./integration.css";
import "./verdict-fx.css";
import "./seasonal.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "A2OJ — Online Judge khối chuyên Tin",
  description: "Nộp bài, contest và đóng góp đề cho lớp / khối chuyên Tin",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body spellCheck={false} className="min-h-full flex flex-col">
        <BackgroundRenderer />
        <SeasonalExperience />
        <Header />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <footer>
          <SiteFooter />
        </footer>
      </body>
    </html>
  );
}
