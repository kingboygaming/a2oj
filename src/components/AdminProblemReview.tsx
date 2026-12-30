"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Pencil, Trash2 } from "lucide-react";

type PendingProblem = {
  id: string;
  slug: string;
  title: string;
  createdAt: Date;
  author: { displayName: string; username: string };
  _count: { testCases: number };
};

export function AdminProblemReview({
  problems,
}: {
  problems: PendingProblem[];
}) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<{
    id: string;
    type: "approve" | "delete";
  } | null>(null);
  const [error, setError] = useState("");

  async function approve(problemId: string) {
    setPendingAction({ id: problemId, type: "approve" });
    setError("");

    try {
      const response = await fetch(`/api/admin/problems/${problemId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve" }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error ?? "Không thể duyệt đề. Hãy thử lại.");
        return;
      }

      router.refresh();
    } catch {
      setError("Không thể kết nối để duyệt đề.");
    } finally {
      setPendingAction(null);
    }
  }

  async function remove(problem: PendingProblem) {
    if (
      !window.confirm(
        `Xóa đề chờ duyệt "${problem.title}"? Thao tác này sẽ xóa ${problem._count.testCases} test case và không thể hoàn tác.`,
      )
    ) {
      return;
    }

    setPendingAction({ id: problem.id, type: "delete" });
    setError("");

    try {
      const response = await fetch(`/api/admin/problems/${problem.id}`, {
        method: "DELETE",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error ?? "Không thể xóa đề. Hãy thử lại.");
        return;
      }

      router.refresh();
    } catch {
      setError("Không thể kết nối để xóa đề.");
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className="ds-admin-review">
      <div
        className="ds-ledger-wrap"
        role="region"
        tabIndex={0}
        aria-label="Đề chờ duyệt, cuộn ngang"
      >
        <table className="ds-ledger ds-admin-pending-table">
          <caption className="sr-only">
            Đề đóng góp đang chờ duyệt, sắp xếp theo thời gian gửi
          </caption>
          <thead>
            <tr>
              <th scope="col">Đề</th>
              <th scope="col">Tác giả</th>
              <th scope="col" className="num">Test</th>
              <th scope="col">Ngày gửi</th>
              <th scope="col">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {problems.map((problem) => (
              <tr key={problem.id}>
                <td>
                  <Link href={`/problems/${problem.slug}`} className="ds-ledger-title">
                    {problem.title}
                  </Link>
                  <span className="ds-ledger-slug">{problem.slug}</span>
                </td>
                <td>
                  <Link
                    href={`/users/${encodeURIComponent(problem.author.username)}`}
                    className="ds-admin-author"
                  >
                    @{problem.author.username}
                  </Link>
                  <span className="ds-admin-author-name">
                    {problem.author.displayName}
                  </span>
                </td>
                <td className="num">{problem._count.testCases}</td>
                <td className="ds-admin-date">
                  {new Date(problem.createdAt).toLocaleDateString("vi-VN")}
                </td>
                <td>
                  <div className="ds-admin-row-actions">
                    <Link
                      href={`/admin/problems/${problem.id}/edit`}
                      className="ds-btn ds-btn-ghost ds-btn-sm"
                    >
                      <Pencil aria-hidden="true" />
                      Chỉnh sửa
                    </Link>
                    <button
                      type="button"
                      disabled={pendingAction !== null}
                      onClick={() => approve(problem.id)}
                      className="ds-btn ds-btn-primary ds-btn-sm"
                    >
                      <Check aria-hidden="true" />
                      {pendingAction?.id === problem.id && pendingAction.type === "approve"
                        ? "Đang duyệt…"
                        : "Duyệt và xuất bản"}
                    </button>
                    <button
                      type="button"
                      disabled={pendingAction !== null}
                      onClick={() => remove(problem)}
                      className="ds-btn ds-btn-danger ds-btn-sm"
                    >
                      <Trash2 aria-hidden="true" />
                      {pendingAction?.id === problem.id && pendingAction.type === "delete"
                        ? "Đang xóa…"
                        : "Xóa"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {error && (
        <p role="alert" className="ds-admin-error">
          {error}
        </p>
      )}
    </div>
  );
}
