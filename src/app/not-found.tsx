import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="ds-page">
      <section className="ds-panel">
        <div className="ds-empty">
          <div className="ds-empty-mark" aria-hidden="true">
            <FileQuestion />
          </div>
          <h1>404 — Không tìm thấy trang</h1>
          <p>
            Đường dẫn bạn truy cập không tồn tại hoặc bạn không có quyền xem nội dung này.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/" className="ds-btn ds-btn-primary">
              Về trang chủ
            </Link>
            <Link href="/problems" className="ds-btn ds-btn-secondary">
              Danh sách bài tập
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
