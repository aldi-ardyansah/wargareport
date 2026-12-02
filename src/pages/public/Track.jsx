import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import NavPublic from "../../components/NavPublic";
import Footer from "../../components/Footer";

export default function Track() {
  const navigate = useNavigate();
  const reports = useSelector((state) => state.report.reports);

  const [reference, setReference] = useState("");
  const [verificationContact, setVerificationContact] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();

    setResult(null);
    setError("");

    const searchReference = reference.trim().toUpperCase();
    const contact = verificationContact.trim().toLowerCase();

    if (!searchReference) {
      setError("Please enter your complaint reference ID.");
      return;
    }

    const foundReport = reports.find(
      (report) => report.reference?.toUpperCase() === searchReference
    );

    if (!foundReport) {
      setError("Report not found. Please check your reference ID.");
      return;
    }

    if (contact) {
      const emailMatches =
        foundReport.reporterEmail?.toLowerCase() === contact;

      const phoneMatches =
        foundReport.reporterPhone?.replace(/\s+/g, "") ===
        verificationContact.trim().replace(/\s+/g, "");

      if (!emailMatches && !phoneMatches) {
        setError("The verification email or phone number does not match this report.");
        return;
      }
    }

    setResult(foundReport);
  };

  const handleSample = (sampleReference) => {
    setReference(sampleReference);
    setVerificationContact("");
    setResult(null);
    setError("");
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "submitted":
        return "border-(--border-color-gray-light) bg-(--bg-color-body) text-(--font-color-gray)";

      case "in review":
        return "border-(--border-color-orange-light) bg-(--bg-color-orange-light) text-(--font-color-orange)";

      case "resolved":
        return "border-(--border-color-green-light) bg-(--bg-color-green-light) text-(--font-color-green)";

      case "rejected":
        return "border-(--border-color-gray-light) bg-(--bg-color-body) text-(--font-color-red)";

      default:
        return "border-(--border-color-gray-light) bg-(--bg-color-body) text-(--font-color-gray)";
    }
  };

  return (
    <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
      <NavPublic />
      <main className="mx-auto mt-10 w-[90%] px-4 md:px-9">
        <div className="flex flex-col items-start gap-10 pt-15 lg:flex-row">
          <div className="w-full rounded-2xl border border-(--border-color-gray) bg-(--bg-color-white) p-4 sm:p-6 md:w-full md:p-8 lg:w-[56%]">
            <span className="font-['IBM_Plex_Mono'] text-xs font-medium text-(--font-color-gray-light)">CITIZEN PORTAL</span>
            <h1 className="mt-4 font-['Fraunces'] text-3xl font-semibold text-(--font-color-black) sm:text-4xl">Track your complaint</h1>
            <span className="mt-4 block text-sm leading-relaxed text-(--font-color-gray)">Enter your official case reference number to view real-time triage progress, inspector assignment, and official replies.</span>
            <form onSubmit={handleSearch} className="mt-7 flex flex-col gap-2">
              <label htmlFor="complaint-reference" className="font-['IBM_Plex_Mono'] text-xs font-medium text-(--font-color-gray)">COMPLAINT REFERENCE ID *</label>
              <input
                id="complaint-reference"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                className="min-w-0 w-full rounded-2xl border border-(--border-color-gray) bg-transparent p-2 font-['IBM_Plex_Mono'] text-xs text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light) focus:ring focus:ring-(--font-color-green)"
                type="text"
                placeholder="e.g. CMP-2026-8841"
              />
              <label htmlFor="verification-contact" className="mt-2 font-['IBM_Plex_Mono'] text-xs font-medium text-(--font-color-gray)">EMAIL ADDRESS OR PHONE (OPTIONAL VERIFICATION)</label>
              <input
                id="verification-contact"
                value={verificationContact}
                onChange={(event) => setVerificationContact(event.target.value)}
                className="min-w-0 w-full rounded-2xl border border-(--border-color-gray) bg-transparent p-2 text-xs text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light) focus:ring focus:ring-(--font-color-green)"
                type="text"
                placeholder="citizen@example.com or phone number"
              />
              <button type="submit" className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-(--font-color-green) px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) sm:w-fit">
                <img src="/icons/i-search-white.svg" alt="Icon Search White" />
                Lookup report status
                <img src="/icons/i-arrow-right.svg" alt="Icon Arrow Right" />
              </button>
            </form>

            {error && (
              <div className="mt-4 rounded-xl border border-(--border-color-orange-light) bg-(--bg-color-orange-light) p-3 text-xs leading-relaxed text-(--font-color-orange)">
                {error}
              </div>
            )}

            {result && (
              <div className="mt-5 flex flex-col gap-3 rounded-xl border border-(--border-color-green-light) bg-(--bg-color-green-light) p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium text-(--font-color-green)">REPORT FOUND</span>
                  <span className={`rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyle(result.status)}`}>
                    {result.status}
                  </span>
                </div>
                <h2 className="font-['Fraunces'] text-lg font-semibold text-(--font-color-black)">{result.title}</h2>
                <div className="flex flex-col gap-1 text-xs text-(--font-color-gray)">
                  <span>Reference: <strong className="font-['IBM_Plex_Mono']">{result.reference}</strong></span>
                  <span>Category: {result.category?.name || "-"}</span>
                  <span>Location: {result.location?.address || "-"}</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/detail-report/${result.id}`)}
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-(--bg-color-green) px-4 py-2.5 text-xs font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                >
                  View report details
                  <img src="/icons/i-arrow-right.svg" alt="Icon Arrow Right" />
                </button>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-1 border-t border-(--border-color-gray) pt-5">
              <span className="text-xs text-(--font-color-gray-light)">Try a sample record:</span>
              <button
                type="button"
                onClick={() => handleSample("CMP-2026-8841")}
                className="cursor-pointer font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-green) transition-colors hover:text-(--font-color-black)"
              >
                CMP-2026-8841
              </button>
              <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">·</span>
              <button
                type="button"
                onClick={() => handleSample("CMP-2026-8794")}
                className="cursor-pointer font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-green) transition-colors hover:text-(--font-color-black)"
              >
                CMP-2026-8794 (Resolved)
              </button>
            </div>
          </div>
          <div className="flex w-full flex-col gap-6 lg:w-[44%]">
            <div className="flex gap-2 border-b border-(--border-color-gray) pb-7">
              <div className="shrink-0">
                <img className="h-5 w-5" src="/icons/i-help-circle.svg" alt="Icon Help Circle" />
              </div>
              <div className="flex flex-col gap-2 text-sm leading-relaxed text-(--font-color-gray)">
                <p>
                  Your tracking ID was displayed on your confirmation receipt and sent to your registered email address immediately upon intake.
                </p>
                <p>
                  Reports filed anonymously can only be tracked using this unique key; officers cannot retrieve records by name without it.
                </p>
              </div>
            </div>
            <div>
              <Link className="text-sm font-semibold text-(--font-color-green) transition-colors hover:text-(--font-color-black)" to="/live-feed">Browse recent public reports →</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}