import { Link } from "react-router";
import { useSelector } from "react-redux";
import { selectReports } from "../../features/report/reportSlice";
import NavAdmin from "../../components/NavAdmin";
import Footer from "../../components/Footer";

function ModerationBanner() {
  const reports = useSelector(selectReports);

  const pendingReports = reports.filter(
    (report) =>
      report.status === "Submitted" || report.status === "In review"
  );

  return (
    <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
      <NavAdmin />
      <main className="mx-auto w-[90%] px-4 pt-25 md:px-9">
        <div className="flex flex-col gap-3 py-5">
          <span className="font-['IBM_Plex_Mono'] text-xs font-semibold tracking-widest text-(--font-color-gray-light)">
            SYSTEM GOVERNANCE
          </span>
          <h1 className="font-['Fraunces'] text-2xl font-semibold text-(--font-color-black) sm:text-2xl md:text-3xl">
            Civic Administration & Policies
          </h1>
          <p className="max-w-180 text-sm leading-[1.75] text-(--font-color-gray)">
            Verify incoming citizen reports, route them to the responsible bureau, and configure statutory SLA benchmarks, taxonomy, and agency contacts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-(--border-color-gray) pb-3">
          <Link
            to="/admin/escalation-desk"
            className="flex items-center gap-2 rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
          >
            Escalation Desk
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-(--bg-color-green)/10 font-['IBM_Plex_Mono'] text-xs text-(--font-color-green)">
              {pendingReports.length}
            </span>
          </Link>
          <Link
            to="/admin/sla-benchmark"
            className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
          >
            SLA Benchmarks
          </Link>
          <Link
            to="/admin/categories"
            className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
          >
            Categories
          </Link>
          <Link
            to="/admin/agencies"
            className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
          >
            Agencies
          </Link>
          <Link
            to="/admin/officer-accounts"
            className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
          >
            Officer Accounts
          </Link>
          <Link
            to="/admin/moderation"
            className="rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white)"
          >
            Moderation
          </Link>
        </div>

        <section className="mt-5 flex flex-col gap-5">
          <span className="font-['IBM_Plex_Mono'] text-xs tracking-widest text-(--font-color-gray-light)">
            PUBLIC TRANSPARENCY & CONTENT FILTER LOG
          </span>

          <div className="rounded-2xl border border-(--border-color-gray) bg-(--bg-color-white) p-4 sm:p-5">
            <div className="flex flex-col gap-2">
              <h2 className="text-base font-semibold text-(--font-color-black)">
                Automated PII Redaction Engine
              </h2>

              <p className="text-sm leading-relaxed text-(--font-color-gray)">
                Resident phone numbers, full surnames, and email prefixes are automatically stripped prior to caching in the public registry. All media uploads are scanned for illicit metadata and license plate markers.
              </p>
            </div>

            <div className="mt-2 rounded-xl border border-(--border-color-gray) bg-(--bg-color-gray) px-3 py-2">
              <div className="flex flex-col gap-1 font-['IBM_Plex_Mono'] text-xs leading-relaxed text-(--font-color-gray)">
                <span>Filter Status: Nominal</span>
                <span>PII Rules: 14 strict redaction patterns active</span>
                <span>False report audit threshold: 3 incidents per IP/subnet</span>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default ModerationBanner;