"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function PreviousPageButton({ fallbackHref }: { fallbackHref: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push(fallbackHref);
        }
      }}
      className="ds-btn ds-btn-secondary mb-4"
    >
      <ArrowLeft aria-hidden="true" />
      Quay lại
    </button>
  );
}
