import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { selectReports } from "../../store/slices/reportSlice";
import { selectAgencies } from "../../store/slices/agencySlice";
import NavOfficer from "../../components/NavOfficer";
import Footer from "../../components/Footer";

const statusFilters = [
  "All",
  "Received",
  "In review",
  "Assigned",
  "Awaiting your info",
  "Resolved"
];

function formatDate(date) {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric"
  });
}

function getSlaInfo(dueAt) {
  if (!dueAt) {
    return {
      label: "No SLA",
      isOverdue: false
    };
  }

  const remaining = new Date(dueAt).getTime() - Date.now();

  if (Number.isNaN(remaining)) {
    return {
      label: "No SLA",
      isOverdue: false
    };
  }

  if (remaining <= 0) {
    return {
      label: "SLA Breached",
      isOverdue: true
    };
  }

  const totalHours = Math.floor(remaining / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

  return {
    label: days > 0
      ? `${days}d ${hours}h left`
      : `${hours}h ${minutes}m left`,
    isOverdue: false
  };
}

function getStatusLabel(status) {
  const labels = {
    Submitted: "Received",
    "Under Review": "In review",
    Assigned: "Assigned",
    "Awaiting Info": "Awaiting your info",
    Resolved: "Resolved"
  };

  return labels[status] || status || "Received";
}

function OfficerAssignedQueue() {
  const reports = useSelector(selectReports);
  const agencies = useSelector(selectAgencies);

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedAgency, setSelectedAgency] = useState("all");
  const [slaBreachOnly, setSlaBreachOnly] = useState(false);
  const [selectedReports, setSelectedReports] = useState([]);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const keyword = search.toLowerCase();
      const statusLabel = getStatusLabel(report.status);

      const matchesSearch = [
        report.reference,
        report.title,
        report.location?.address,
        report.location?.place,
        report.location?.district,
        report.agency,
        "Officer"
      ].some((value) =>
        String(value || "").toLowerCase().includes(keyword)
      );

      const matchesStatus =
        selectedStatus === "All" || statusLabel === selectedStatus;

      const matchesAgency =
        selectedAgency === "all" || report.agency === selectedAgency;

      const matchesSla =
        !slaBreachOnly || getSlaInfo(report.dueAt).isOverdue;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesAgency &&
        matchesSla
      );
    });
  }, [
    reports,
    search,
    selectedStatus,
    selectedAgency,
    slaBreachOnly
  ]);

  const allSelected =
    filteredReports.length > 0 &&
    filteredReports.every((report) => selectedReports.includes(report.id));

  function handleSelectAll(e) {
    if (e.target.checked) {
      setSelectedReports(filteredReports.map((report) => report.id));
    } else {
      setSelectedReports([]);
    }
  }

  function handleSelectReport(id) {
    setSelectedReports((previous) =>
      previous.includes(id)
        ? previous.filter((reportId) => reportId !== id)
        : [...previous, id]
    );
  }

  function handleExport() {
    const headers = [
      "Reference",
      "Title",
      "Location",
      "Agency",
      "Status",
      "Assignee",
      "SLA Countdown",
      "Updated At"
    ];

    const rows = filteredReports.map((report) => [
      report.reference || report.id,
      report.title || "",
      report.location?.address || "",
      report.agency || "",
      getStatusLabel(report.status),
      "Officer",
      getSlaInfo(report.dueAt).label,
      report.updatedAt || ""
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "officer-queue.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <>
      <NavOfficer />
      <main className="min-h-screen bg-(--bg-color-body) px-4 pt-28 pb-16 sm:px-6 sm:pb-20 lg:px-25">
        <div className="mx-auto flex w-full max-w-400 flex-col gap-5">
          <section className="flex flex-col gap-2">
            <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-widest text-(--font-color-gray-light)">
              TRIAGE & CASE DISPATCH · VERIFICATION DESK
            </span>
            <h1 className="font-['Fraunces'] text-3xl font-bold text-(--font-color-black)">
              Officer Queue
            </h1>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <p className="max-w-2xl font-['Public_Sans'] text-sm leading-relaxed text-(--font-color-gray)">
                Showing cases routed to the assigned agencies. Coordinate field technicians and track SLA countdowns.
              </p>
              <button
                type="button"
                onClick={handleExport}
                disabled={filteredReports.length === 0}
                className="flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-4 py-2 font-['Public_Sans'] text-xs font-medium text-(--font-color-black) transition-colors hover:bg-(--bg-color-green-light) disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:self-auto"
              >
                <img src="/icons/i-download.svg" alt="" className="h-4 w-4" />
                Export Queue CSV
              </button>
            </div>
          </section>
          <section className="flex flex-col gap-3">
            <div className="flex w-full items-center gap-2 rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2.5 focus-within:border-(--border-color-green) sm:max-w-90">
              <img src="/icons/i-search.svg" alt="" className="h-4 w-4 shrink-0" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search queue by ID, keywords or address..."
                className="w-full min-w-0 bg-transparent font-['Public_Sans'] text-xs text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light)"
              />
            </div>
            <div className="flex flex-col gap-2 xl:flex-row xl:items-center">
              <div className="flex w-full flex-wrap items-center gap-1 rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-2 py-1.5 xl:w-fit xl:shrink-0 xl:flex-nowrap">
                <span className="shrink-0 px-2 font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray)">
                  STATUS:
                </span>
                {statusFilters.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setSelectedStatus(status)}
                    className={`cursor-pointer whitespace-nowrap rounded-full px-2 py-1.5 font-['Public_Sans'] text-xs transition-colors ${
                      selectedStatus === status
                        ? "bg-(--bg-color-green) text-(--font-color-white)"
                        : "text-(--font-color-gray) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <div className="flex w-full min-w-0 items-center gap-2 rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-2.5 py-2 xl:flex-1">
                <span className="shrink-0 font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray)">
                  BUREAU:
                </span>
                <select
                  value={selectedAgency}
                  onChange={(e) => setSelectedAgency(e.target.value)}
                  className="min-w-0 flex-1 cursor-pointer truncate bg-transparent font-['Public_Sans'] text-xs text-(--font-color-gray) outline-none"
                >
                  <option value="all">All Agencies</option>
                  {agencies.map((agency) => (
                    <option key={agency.id} value={agency.name}>
                      {agency.name}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex w-fit shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2 font-['Public_Sans'] text-xs text-(--font-color-gray)">
                <img src="/icons/i-shield-alert.svg" alt="" className="h-4 w-4" />
                <input
                  type="checkbox"
                  checked={slaBreachOnly}
                  onChange={(e) => setSlaBreachOnly(e.target.checked)}
                  className="sr-only"
                />
                SLA Breach Only
              </label>
            </div>
          </section>
          <section className="w-full overflow-x-auto rounded-xl border border-(--border-color-gray) bg-(--bg-color-white)">
            <table className="w-full min-w-220 border-collapse text-left">
              <thead>
                <tr className="border-b border-(--border-color-gray) bg-(--bg-color-body)">
                  <th className="w-10 px-3 py-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={handleSelectAll}
                      className="h-4 w-4 cursor-pointer accent-(--bg-color-green)"
                    />
                  </th>
                  {[
                    "ID",
                    "TITLE / LOCATION",
                    "STATUS",
                    "SLA COUNTDOWN",
                    "ASSIGNEE",
                    "UPDATED",
                    "ACTION"
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-3 py-3 font-['IBM_Plex_Mono'] text-xs font-medium tracking-wider text-(--font-color-gray)"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredReports.length > 0 ? (
                  filteredReports.map((report) => {
                    const sla = getSlaInfo(report.dueAt);

                    return (
                      <tr
                        key={report.id}
                        className="border-b border-(--border-color-gray) last:border-b-0 transition-colors hover:bg-(--bg-color-green-light)"
                      >
                        <td className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={selectedReports.includes(report.id)}
                            onChange={() => handleSelectReport(report.id)}
                            className="h-4 w-4 cursor-pointer accent-(--bg-color-green)"
                          />
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <span className="font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-green)">
                            {report.reference || report.id}
                          </span>
                        </td>
                        <td className="max-w-75 px-3 py-3">
                          <div className="flex flex-col gap-1">
                            <span className="truncate font-['Public_Sans'] text-sm font-semibold text-(--font-color-black)">
                              {report.title || "Untitled Report"}
                            </span>
                            <span className="truncate font-['Public_Sans'] text-xs text-(--font-color-gray-light)">
                              {report.agency || "Agency unavailable"} · {report.location?.address || report.location?.place || report.location?.district || "Location unavailable"}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <span className="inline-flex items-center gap-1 rounded-full border border-(--border-color-green) bg-(--bg-color-green-light) px-2.5 py-1 font-['Public_Sans'] text-xs font-medium text-(--font-color-green)">
                            {getStatusLabel(report.status)}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <span className={`inline-flex items-center gap-1 font-['IBM_Plex_Mono'] text-xs ${sla.isOverdue ? "text-(--font-color-red)" : "text-(--font-color-gray)"}`}>
                            <img
                              src="/icons/i-clock.svg"
                              alt=""
                              className="h-4 w-4"
                            />
                            {sla.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <span className="font-['Public_Sans'] text-xs font-medium text-(--font-color-black)">
                            Officer
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                            {formatDate(report.updatedAt)}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <Link
                            to={`/officer/triage-detail`}
                            className="inline-flex items-center gap-1 rounded-full border border-(--border-color-green) px-3 py-1.5 font-['Public_Sans'] text-xs font-medium text-(--font-color-green) transition-colors hover:bg-(--bg-color-green-light)"
                          >
                            Triage
                            <img
                              src="/icons/i-chevron-right.svg"
                              alt=""
                              className="h-4 w-4"
                            />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="px-4 py-15 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <span className="font-['Fraunces'] text-lg font-semibold text-(--font-color-black)">
                          No cases found
                        </span>
                        <p className="max-w-sm font-['Public_Sans'] text-sm text-(--font-color-gray)">
                          There are no reports matching your current search or filter criteria.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default OfficerAssignedQueue;