import Link from "next/link";
import { WorldPageClient3D } from "@/components/WorldPageClient3D";
import { getCurrentUser } from "@/lib/auth";
import { loadWorldSnapshot } from "@/lib/world";

export const dynamic = "force-dynamic";

export default async function WorldPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="ds-page">
        <section className="ds-panel mx-auto w-full max-w-2xl">
          <div className="ds-panel-body text-center space-y-3">
            <p className="ds-eyebrow">A2 Kingdom</p>
            <h1>Thế giới 3D</h1>
            <p className="ds-page-subtitle mx-auto">
              Đăng nhập để xây vương quốc, sản xuất tài nguyên và tham gia sự kiện.
            </p>
            <div className="pt-2">
              <Link href="/login" className="ds-btn ds-btn-primary">
                Đăng nhập
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const initialSnapshot = await loadWorldSnapshot(user.id);
  return <WorldPageClient3D initialSnapshot={initialSnapshot} />;
}
