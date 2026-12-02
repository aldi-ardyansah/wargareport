import { Link } from "react-router";
import { useSelector } from "react-redux";
import NavLogin from "../../components/NavUser";
import Footer from "../../components/Footer";

export default function Receipt() {
  const reports = useSelector((state) => state.report.reports);
  const lastSubmittedReportId = useSelector(
    (state) => state.report.lastSubmittedReportId
  );

  const submittedReport = reports.find(
    (report) => report.id === lastSubmittedReportId
  );

  const handleCopy = async () => {
    if (!submittedReport?.reference) return;

    try {
      await navigator.clipboard.writeText(submittedReport.reference);
    } catch {
      console.log("Unable to copy report reference.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!submittedReport) {
    return (
      <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
        <NavLogin />
        <main className="mx-auto w-[90%] px-4 pt-25 pb-20 md:px-9">
          <div className="w-full rounded-2xl border border-(--border-color-gray-light) bg-(--bg-color-white) p-5 md:w-[60%] md:p-7.5">
            <h1 className="font-['Fraunces'] text-2xl font-semibold text-(--font-color-black)">
              Receipt not found
            </h1>
            <p className="mt-2 text-sm text-(--font-color-gray)">
              No submitted report was found for your account.
            </p>
            <Link
              to="/user/topic"
              className="mt-5 inline-flex rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-5 py-2.5 text-sm font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Create a report
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const submittedDate = new Date(submittedReport.createdAt);

  const loggedTime = submittedDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });

  const bureau = submittedReport.category?.bureau || "Municipal Agency";
  const target = submittedReport.category?.target || "Not specified";

  return (
    <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }

            #receipt-ticket,
            #receipt-ticket * {
              visibility: visible;
            }

            #receipt-ticket {
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              margin: 0;
              border: none;
              box-shadow: none;
              background: white;
              color: black;
            }

            #receipt-ticket .print-hidden {
              display: none !important;
            }

            @page {
              margin: 15mm;
            }
          }
        `}
      </style>

      <NavLogin />
      <main className="mx-auto w-[90%] px-4 pt-25 md:px-9">
        <div
          id="receipt-ticket"
          className="w-full rounded-2xl border border-(--border-color-gray-light) bg-(--bg-color-white) p-4 sm:p-5 md:w-[60%] md:p-7.5"
        >
          <div className="border-b border-(--border-color-gray-light) pb-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 rounded-full border border-(--border-color-gray-light) bg-(--bg-color-body) px-4 py-2 text-sm font-medium text-(--font-color-gray)">
                <img src="/icons/i-clock.svg" alt="Icon Clock" />
                Submitted
              </div>
              <span className="font-['IBM_Plex_Mono'] text-sm text-(--font-color-gray-light)">
                Logged {loggedTime}
              </span>
            </div>
            <span className="mt-4 font-['IBM_Plex_Mono'] text-xs font-medium tracking-[1px] text-(--font-color-gray-light)">
              OFFICIAL TRACKING REFERENCE
            </span>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="font-['IBM_Plex_Mono'] text-2xl font-semibold text-(--font-color-green) sm:text-3xl md:text-4xl">
                {submittedReport.reference}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy report reference"
                className="print-hidden flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-(--border-color-gray-light) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light)"
              >
                <img src="/icons/i-copy.svg" alt="Icon Copy" />
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-2 rounded-xl border border-dashed border-(--border-color-gray-light) bg-(--bg-color-body) p-4">
              <span className="text-sm font-semibold text-(--font-color-black)">
                {submittedReport.title}
              </span>
              <span className="font-['IBM_Plex_Mono'] text-xs leading-[1.6] text-(--font-color-gray-light)">
                {bureau} · {submittedReport.location?.address}
              </span>
            </div>
          </div>
          <div className="border-b border-(--border-color-gray-light) py-4">
            <span className="font-['Fraunces'] text-base font-semibold text-(--font-color-black)">
              What happens next
            </span>
            <ol className="mt-4 list-decimal space-y-3 pl-5 marker:text-(--font-color-green)">
              <li className="text-sm leading-[1.6] text-(--font-color-gray)">
                Your report is awaiting evidence verification. Proposed bureau:{" "}
                <span className="font-bold text-(--font-color-gray)">
                  {bureau}
                </span>.
              </li>
              <li className="text-sm leading-[1.6] text-(--font-color-gray)">
                A duty inspector will assess site urgency within the target{" "}
                <span className="font-bold text-(--font-color-gray)">
                  {target} SLA window
                </span>{" "}
                once routed.
              </li>
              <li className="text-sm leading-[1.6] text-(--font-color-gray)">
                Status transitions and official statements will appear directly
                on your tracking page.
              </li>
            </ol>
          </div>
          <div className="print-hidden flex flex-wrap items-center gap-3 pt-4">
            <Link
              to="/track"
              className="flex items-center gap-2 rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-5 py-2.5 text-sm font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Track report status
              <img src="/icons/i-arrow-right.svg" alt="Icon Arrow Right" />
            </Link>
            <button
              type="button"
              onClick={handlePrint}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-(--border-color-gray-light) px-5 py-2.5 text-sm font-medium text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              <img src="/icons/i-print.svg" alt="Icon Print" />
              Print receipt
            </button>
            <Link
              to="/live-feed"
              className="text-sm font-medium text-(--font-color-green) transition-colors hover:text-(--font-color-gray)"
            >
              Back to feed
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}