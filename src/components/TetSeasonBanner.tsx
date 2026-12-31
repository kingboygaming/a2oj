"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useSeasonalView } from "./SeasonalExperience";

export function TetSeasonBanner() {
  const { state } = useSeasonalView();

  if (state.themeId !== "tet-nguyen-dan") return null;

  return (
    <aside className="a2-tet-banner" aria-labelledby="a2-tet-banner-title">
      <div className="a2-tet-mascot">
        <Image
          src="/seasonal/golden-goat.svg"
          alt="Dê Đinh Mùi của A2OJ, mặc áo đỏ và đeo huy hiệu hoa mai vàng"
          width={480}
          height={480}
          priority
        />
      </div>
      <div className="a2-tet-banner-copy">
        <p className="a2-tet-banner-kicker">TẾT ĐINH MÙI · 2027</p>
        <h2 id="a2-tet-banner-title">Spring of the Golden Goat</h2>
        <p>Xuân mới, mục tiêu mới — cùng cộng đồng Chuyên Tin chinh phục bài toán tiếp theo.</p>
      </div>
      <Link href="/problems" className="a2-tet-banner-action">
        Khám phá bài tập
        <ArrowUpRight aria-hidden="true" width={16} height={16} />
      </Link>
    </aside>
  );
}
