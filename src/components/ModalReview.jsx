import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateReportRouting, rejectReport } from "../store/slices/reportSlice";
import { selectOfficers } from "../store/slices/officerSlice";
import { selectAgencies } from "../store/slices/agencySlice";

const categories = [
  { value: "roads-transit", label: "Roads & Transit" },
  { value: "water-sewage", label: "Water & Sewage" },
  { value: "street-lighting", label: "Street Lighting" },
  { value: "sanitation-waste", label: "Sanitation & Waste" },
  { value: "public-parks-trees", label: "Public Parks & Trees" },
  { value: "noise-disturbance", label: "Noise & Disturbance" },
  { value: "building-zoning", label: "Building & Zoning" }
];

function getCategoryValue(value) {
  if (typeof value === "object" && value !== null) {
    return categories.find(
      (item) =>
        item.value === value.id ||
        item.label === value.name ||
        item.value === value.value
    )?.value || "";
  }

  return value || "";
}

function getAgencyName(value) {
  const legacyAgencyNames = {
    "PAM JAYA": "Perumda PAM JAYA (Clean Drinking Water)",
    "Dinas Bina Marga": "Dinas Bina Marga DKI Jakarta (Roads & Sidewalks)"
  };

  if (typeof value === "object" && value !== null) {
    value = value.name || "";
  }

  return legacyAgencyNames[value] || value || "";
}

function handleViewEvidence(file) {
  if (!file?.data && !file?.url) return;

  const fileData = file.data || file.url;

  if (!fileData.startsWith("data:")) {
    window.open(fileData, "_blank", "noopener,noreferrer");
    return;
  }

  try {
    const [metadata, base64] = fileData.split(",");
    const mimeType = metadata.match(/data:(.*?);base64/)?.[1] || file.type;

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);

    for (let index = 0; index < binary.length; index++) {
      bytes[index] = binary.charCodeAt(index);
    }

    const blob = new Blob([bytes], { type: mimeType });
    const objectUrl = URL.createObjectURL(blob);
    const newTab = window.open(objectUrl, "_blank");

    if (!newTab) {
      URL.revokeObjectURL(objectUrl);
      alert("Please allow pop-ups to view this evidence.");
      return;
    }

    newTab.opener = null;

    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  } catch {
    alert("Unable to open this evidence file.");
  }
}

function ModalReview({ isOpen, onClose, report }) {
  const dispatch = useDispatch();
  const officers = useSelector(selectOfficers);
  const agencies = useSelector(selectAgencies);

  const [category, setCategory] = useState(getCategoryValue(report?.category));
  const [agency, setAgency] = useState(getAgencyName(report?.agency));
  const [officer, setOfficer] = useState(report?.officer?.id || "");
  const [priority, setPriority] = useState(report?.priority || "Standard");
  const [slaHours, setSlaHours] = useState(report?.slaHours || 48);
  const [note, setNote] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen || !report) return null;

  const agencyList = Array.isArray(agencies) ? agencies : [];
  const officerList = Array.isArray(officers) ? officers : [];

  const selectedAgency = agencyList.find(
    (item) => item.name === agency
  );

  const availableOfficers = officerList.filter(
    (item) =>
      String(item.agencyId) === String(selectedAgency?.id) &&
      item.status === "Active"
  );

  function handleAgencyChange(value) {
    setAgency(value);
    setOfficer("");
  }

  function handleVerify() {
    if (!category || !agency || !officer || !priority || !slaHours) {
      setError("Please complete all routing fields.");
      return;
    }

    if (!selectedAgency) {
      setError("Please select a valid agency.");
      return;
    }

    const selectedOfficer = availableOfficers.find(
      (item) => String(item.id) === String(officer)
    );

    if (!selectedOfficer) {
      setError("Please select an active officer.");
      return;
    }

    dispatch(
      updateReportRouting({
        reportId: report.id,
        category,
        agencyId: selectedAgency.id,
        agency,
        officer: selectedOfficer,
        priority,
        slaHours: Number(slaHours),
        note
      })
    );

    onClose();
  }

  function handleReject() {
    if (!rejectionReason.trim()) {
      setError("Please provide a reason for rejecting this report.");
      return;
    }

    dispatch(
      rejectReport({
        reportId: report.id,
        reason: rejectionReason.trim()
      })
    );

    onClose();
  }

  function formatDate(date) {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Jakarta"
    });
  }

  return (
    <div className="fixed inset-0 z-2000 flex justify-end bg-black/50">
      <div className="flex h-full w-[90%] flex-col overflow-hidden border-l border-(--border-color-gray) bg-(--bg-color-white) sm:w-full sm:max-w-105">
        <div className="flex shrink-0 items-start justify-between border-b border-(--border-color-gray) bg-(--bg-color-gray) px-4 py-4">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-['IBM_Plex_Mono'] text-[10px] tracking-widest text-(--font-color-gray-light)">
              ESCALATION DESK
            </span>
            <h2 className="font-['Fraunces'] text-sm font-semibold leading-tight text-(--font-color-black)">
              Verify incoming report
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="ml-3 shrink-0 cursor-pointer text-lg text-(--font-color-gray) transition-colors hover:text-(--font-color-black)"
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="flex flex-col gap-3">
              <section className="flex flex-col gap-2 rounded-xl border border-dashed border-(--border-color-gray) bg-(--bg-color-gray) p-3">
                <span className="font-['IBM_Plex_Mono'] text-[10px] text-(--font-color-green)">
                  {report.reference || "-"}
                </span>

                <h3 className="font-['Fraunces'] text-sm font-semibold leading-relaxed text-(--font-color-black)">
                  {report.title || "Untitled report"}
                </h3>

                <p className="font-['Public_Sans'] text-xs leading-relaxed text-(--font-color-gray)">
                  {report.description || report.review?.description || "-"}
                </p>

                <div className="flex flex-col gap-1 font-['IBM_Plex_Mono'] text-[10px] leading-relaxed text-(--font-color-gray-light)">
                  <span>
                    {report.location?.address || "-"}
                  </span>
                  <span>
                    Reported by {report.review?.anonymous ? "an anonymous resident" : report.review?.reporterName || "a resident"}
                  </span>
                  <span>
                    {report.evidence?.length || 0} evidence file(s) · submitted {formatDate(report.createdAt)}
                  </span>
                </div>

                <a
                  href={`/detail-report/${report.id}`}
                  className="font-['Public_Sans'] text-xs font-semibold text-(--font-color-green) transition-colors hover:underline"
                >
                  Open full case record →
                </a>
              </section>

              <section className="flex items-center justify-between rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-3">
                <span className="font-['Public_Sans'] text-xs text-(--font-color-gray)">
                  Review attached evidence ({report.evidence?.length || 0})
                </span>
                <span className="text-xs text-(--font-color-gray-light)">
                  •
                </span>
              </section>

              {report.evidence?.length > 0 && (
                <section className="flex flex-col gap-2">
                  {report.evidence.map((file, index) => (
                    <button
                      key={file.id || index}
                      type="button"
                      onClick={() => handleViewEvidence(file)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2 text-left text-xs text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                    >
                      <span className="min-w-0 truncate font-['Public_Sans']">
                        {file.name || `Evidence ${index + 1}`}
                      </span>
                      <span className="shrink-0 font-['Public_Sans'] text-(--font-color-green)">
                        View ↗
                      </span>
                    </button>
                  ))}
                </section>
              )}

              <section className="flex flex-col gap-1.5">
                <label className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">
                  CATEGORY
                </label>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-(--border-color-green) bg-(--bg-color-white) px-3 py-2.5 font-['Public_Sans'] text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                >
                  <option value="">Select category</option>
                  {categories.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </section>

              <section className="flex flex-col gap-1.5">
                <label className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">
                  ROUTE TO AGENCY
                </label>

                <select
                  value={agency}
                  onChange={(e) => handleAgencyChange(e.target.value)}
                  className="w-full rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2.5 font-['Public_Sans'] text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                >
                  <option value="">Select agency</option>
                  {agencyList.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </section>

              <section className="flex flex-col gap-1.5">
                <label className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">
                  ASSIGNED OFFICER
                </label>

                <select
                  value={officer}
                  onChange={(e) => setOfficer(e.target.value)}
                  disabled={!agency}
                  className="w-full rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2.5 font-['Public_Sans'] text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green) disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">
                    {agency ? "Select officer" : "Select an agency first"}
                  </option>
                  {availableOfficers.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — {item.badgeId}
                    </option>
                  ))}
                </select>

                {agency && availableOfficers.length === 0 && (
                  <span className="font-['Public_Sans'] text-[10px] text-red-600">
                    No active officers are registered under this agency.
                  </span>
                )}
              </section>

              <section className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5">
                  <span className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">
                    PRIORITY
                  </span>

                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2.5 font-['Public_Sans'] text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                  >
                    <option value="Standard">Standard</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">
                    SLA WINDOW (HOURS)
                  </span>

                  <select
                    value={slaHours}
                    onChange={(e) => setSlaHours(Number(e.target.value))}
                    className="w-full rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-2.5 font-['Public_Sans'] text-xs text-(--font-color-black) outline-none transition-colors focus:border-(--border-color-green)"
                  >
                    <option value={24}>24</option>
                    <option value={36}>36</option>
                    <option value={48}>48</option>
                    <option value={72}>72</option>
                    <option value={168}>168 (7 days)</option>
                  </select>
                </label>
              </section>

              <section className="flex flex-col gap-1.5">
                <label className="font-['IBM_Plex_Mono'] text-[10px] tracking-wider text-(--font-color-gray)">
                  ROUTING / AUDIT NOTE
                </label>

                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Evidence check, priority override, or reason for rejection..."
                  className="w-full resize-none rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-2.5 font-['Public_Sans'] text-xs leading-relaxed text-(--font-color-black) outline-none placeholder:text-(--font-color-gray-light) transition-colors focus:border-(--border-color-green)"
                />

                <span className="font-['Public_Sans'] text-[10px] text-(--font-color-gray-light)">
                  Required when rejecting. Saved to the public audit trail.
                </span>
              </section>

              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-3 font-['Public_Sans'] text-xs text-red-700">
                  {error}
                </p>
              )}

              {isRejecting && (
                <section className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-3">
                  <h3 className="font-['Fraunces'] text-sm font-semibold text-red-800">
                    Reject this report
                  </h3>

                  <p className="font-['Public_Sans'] text-xs leading-relaxed text-red-700">
                    Provide a reason for rejecting this report.
                  </p>

                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={3}
                    placeholder="Enter rejection reason..."
                    className="w-full resize-none rounded-xl border border-red-200 bg-white px-3 py-2.5 font-['Public_Sans'] text-xs text-(--font-color-black) outline-none transition-colors focus:border-red-400"
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsRejecting(false);
                        setRejectionReason("");
                        setError("");
                      }}
                      className="cursor-pointer rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-4 py-2 font-['Public_Sans'] text-xs font-medium text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleReject}
                      className="cursor-pointer rounded-full border border-red-700 bg-red-700 px-4 py-2 font-['Public_Sans'] text-xs font-semibold text-white transition-colors hover:border-red-800 hover:bg-red-800"
                    >
                      Confirm rejection
                    </button>
                  </div>
                </section>
              )}
            </div>
          </div>

          {!isRejecting && (
            <div className="flex flex-col-reverse gap-2 border-t border-(--border-color-gray) px-4 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-4 py-2 font-['Public_Sans'] text-xs font-medium text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsRejecting(true);
                  setError("");
                }}
                className="cursor-pointer font rounded-full border border-(--border-color-red) bg-(--bg-color-red) px-4 py-2 font-['Public_Sans'] text-xs font-semibold text-white transition-colors hover:bg-(--bg-color-red-light) hover:text-(--font-color-red)"
              >
                Reject report
              </button>

              <button
                type="button"
                onClick={handleVerify}
                className="cursor-pointer rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 font-['Public_Sans'] text-xs font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
              >
                Verify & route
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ModalReview;