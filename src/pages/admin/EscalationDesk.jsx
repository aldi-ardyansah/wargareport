import { useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import NavAdmin from "../../components/NavAdmin";
import Footer from "../../components/Footer";
import ModalReview from "../../components/ModalReview";
import { selectReports } from "../../features/report/reportSlice";

function EscalationDesk() {
  const reports = useSelector(selectReports);

  const [search, setSearch] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const pendingReports = reports.filter(
    (report) => report.status === "Submitted" || report.status === "In review"
  );

  const filteredReports = pendingReports.filter((report) => {
    const searchValue = search.toLowerCase();

    const category =
      typeof report.category === "object"
        ? report.category?.name || report.category?.title || ""
        : report.category || "";

    const searchableValues = [
      report.reference,
      report.title,
      category,
      report.location?.address,
      report.location?.place
    ];

    return searchableValues.some((value) =>
      String(value || "").toLowerCase().includes(searchValue)
    );
  });

  function formatDate(date) {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Jakarta"
    }) + " GMT+7";
  }

  function getCategoryName(category) {
    if (typeof category === "object") {
      return category?.name || category?.title || "Uncategorized";
    }

    return category || "Uncategorized";
  }

  function handleOpenReview(report) {
    setSelectedReport(report);
    setIsReviewOpen(true);
  }

  function handleCloseReview() {
    setIsReviewOpen(false);
    setSelectedReport(null);
  }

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
            className="flex items-center gap-2 rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white)"
          >
            Escalation Desk
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/20 font-['IBM_Plex_Mono'] text-xs">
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
            className="rounded-full border border-transparent px-4 py-2 text-xs font-medium text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
          >
            Moderation
          </Link>
        </div>

        <section className="mt-8 flex flex-col gap-6 sm:mt-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-2">
              <h2 className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light) sm:text-sm">
                VERIFICATION & AGENCY ROUTING
              </h2>
              <p className="text-xs leading-relaxed text-(--font-color-gray-light)">
                {pendingReports.length} {pendingReports.length === 1 ? "report" : "reports"} awaiting evidence review and agency routing.
                {pendingReports.length > 0 && (
                  <> Oldest submitted {formatDate(
                    [...pendingReports].sort(
                      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
                    )[0].createdAt
                  )}.</>
                )}
              </p>
            </div>
            <Link
              to="/admin/officer-accounts"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-4 py-2 text-xs font-semibold text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) sm:w-fit"
            >
              <img src="/icons/i-shield-black.svg" alt="Icon Shield Black" />
              Open officer accounts
            </Link>
          </div>

          <div className="flex flex-col gap-5">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, title, category, or street..."
              className="w-full rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-4 py-2 text-sm text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light) transition-colors focus:border-(--border-color-green) sm:max-w-138"
            />

            <div className="overflow-x-auto rounded-2xl border border-(--border-color-gray) bg-(--bg-color-white)">
              <table className="w-full min-w-225 border-collapse text-left">
                <thead>
                  <tr className="border-b border-(--border-color-gray) bg-(--bg-color-gray)">
                    <th className="px-4 py-4 font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-gray)">
                      CASE
                    </th>
                    <th className="px-4 py-4 font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-gray)">
                      PROPOSED ROUTE
                    </th>
                    <th className="px-4 py-4 font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-gray)">
                      SUBMITTED
                    </th>
                    <th className="px-4 py-4 font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-gray)">
                      EVIDENCE
                    </th>
                    <th className="px-4 py-4 text-center font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-gray)">
                      ACTION
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.length > 0 ? (
                    filteredReports.map((report) => (
                      <tr key={report.id} className="border-b border-(--border-color-gray) last:border-b-0">
                        <td className="px-4 py-5">
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-semibold text-(--font-color-black)">
                              {report.title || "Untitled report"}
                            </span>
                            <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                              {report.reference}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-5">
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-(--font-color-black)">
                              {getCategoryName(report.category)}
                            </span>
                            <span className="text-xs text-(--font-color-gray-light)">
                              {report.location?.address || "No address provided"}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-5 font-['IBM_Plex_Mono'] text-xs text-(--font-color-black)">
                          {formatDate(report.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-5 font-['IBM_Plex_Mono'] text-xs text-(--font-color-black)">
                          {report.evidence?.length || 0} file{report.evidence?.length !== 1 ? "s" : ""}
                        </td>
                        <td className="px-4 py-5 text-center">
                          <button
                            type="button"
                            onClick={() => handleOpenReview(report)}
                            className="inline-flex cursor-pointer rounded-full border border-(--border-color-gray) px-2 py-1 text-xs font-semibold text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-4 py-12 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <span className="text-sm font-semibold text-(--font-color-black)">
                            {search ? "No matching reports found." : "No reports awaiting review."}
                          </span>
                          <p className="text-xs text-(--font-color-gray-light)">
                            {search
                              ? "Try searching with a different keyword."
                              : "Newly submitted reports will appear here."}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-center text-xs text-(--font-color-gray-light) sm:hidden">
              Swipe the table horizontally to see all columns.
            </p>
          </div>
        </section>
      </main>

      <ModalReview
        key={selectedReport?.id || "no-report"}
        isOpen={isReviewOpen}
        onClose={handleCloseReview}
        report={selectedReport}
      />

      <Footer />
    </div>
  );
}

export default EscalationDesk;