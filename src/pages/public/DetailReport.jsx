import { Link, useParams } from "react-router";
import { useSelector } from "react-redux";
import NavPublic from "../../components/NavPublic";
import Footer from "../../components/Footer";
import { selectAgencies } from "../../store/slices/agencySlice";

function DetailReport() {
  const { id } = useParams();
  const report = useSelector((state) =>
    state.report.reports.find((item) => item.id === id)
  );

  const currentUser = useSelector((state) => state.auth.currentUser);
  const agencies = useSelector(selectAgencies);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta"
    }) + " GMT+7";
  };

  const formatFileSize = (size) => {
    if (!size) return "0 KB";

    return size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(1)} MB`
      : `${(size / 1024).toFixed(1)} KB`;
  };

  const handleViewImage = (file) => {
    if (!file?.data) return;

    try {
      const [metadata, base64] = file.data.split(",");
      const mimeType = metadata.match(/data:(.*?);base64/)?.[1] || file.type;

      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);

      for (let index = 0; index < binary.length; index++) {
        bytes[index] = binary.charCodeAt(index);
      }

      const blob = new Blob([bytes], { type: mimeType });
      const imageUrl = URL.createObjectURL(blob);
      const newTab = window.open("", "_blank");

      if (!newTab) {
        URL.revokeObjectURL(imageUrl);
        alert("Please allow pop-ups to view this image.");
        return;
      }

      newTab.opener = null;
      newTab.location.href = imageUrl;

      setTimeout(() => URL.revokeObjectURL(imageUrl), 60000);
    } catch {
      alert("Unable to open this image.");
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "submitted":
        return {
          className: "border-(--border-color-gray-light) bg-(--bg-color-body) text-(--font-color-gray)",
          icon: "/icons/i-clock.svg"
        };

      case "in review":
        return {
          className: "border-(--border-color-orange-light) bg-(--bg-color-orange-light) text-(--font-color-orange)",
          icon: "/icons/i-search.svg"
        };

      case "assigned":
        return {
          className: "border-(--border-color-green-light) bg-(--bg-color-green-light) text-(--font-color-green)",
          icon: "/icons/i-check-green.svg"
        };

      case "resolved":
        return {
          className: "border-(--border-color-green-light) bg-(--bg-color-green-light) text-(--font-color-green)",
          icon: "/icons/i-check-green.svg"
        };

      case "rejected":
        return {
          className: "border-(--border-color-gray-light) bg-(--bg-color-body) text-(--font-color-red)",
          icon: "/icons/i-warning-red.svg"
        };

      default:
        return {
          className: "border-(--border-color-gray-light) bg-(--bg-color-body) text-(--font-color-gray)",
          icon: "/icons/i-clock.svg"
        };
    }
  };

  if (!id || !report) {
    return (
      <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
        <NavPublic />
        <main className="mx-auto flex min-h-150 w-[90%] flex-col items-center justify-center gap-3 px-4 pt-20 text-center md:px-9">
          <h1 className="font-['Fraunces'] text-3xl font-semibold text-(--font-color-black)">Report not found</h1>
          <p className="text-sm text-(--font-color-gray)">The report you are looking for does not exist or may have been removed.</p>
          <Link to="/live-feed" className="mt-2 rounded-full bg-(--bg-color-green) px-5 py-2.5 text-sm font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)">Back to Live Feed</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const statusStyle = getStatusStyle(report.status);
  const isOwner = String(report.userId) === String(currentUser?.id);
  const reporterName = report.anonymous
    ? "Warga Anonim"
    : isOwner
      ? currentUser?.name || report.reporterName || "Citizen"
      : report.reporterName || "Citizen";

  const evidence = report.evidence || [];

  const assignedAgency = agencies.find(
    (item) => String(item.id) === String(report.agencyId)
  );

  const agencyName = assignedAgency?.name || report.agency || "-";
  const assignedOfficer = report.officer?.name || "-";

  const pipeline = [
    {
      label: "Submitted",
      completed: true
    },
    {
      label: "Verified by WargaReport",
      completed: ["Assigned", "In review", "Resolved"].includes(report.status)
    },
    {
      label: "Dispatched to Agency",
      completed: ["Assigned", "In review", "Resolved"].includes(report.status)
    },
    {
      label: "Fixed & Verified",
      completed: report.status === "Resolved"
    }
  ];

  const activityHistory = Array.isArray(report.activityHistory)
    ? [...report.activityHistory].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      )
    : [];

  return (
    <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
      <NavPublic />
      <main className="mx-auto mt-5 w-[90%] px-4 md:px-9">
        <div className="flex flex-col gap-5 pt-20">
          <div className="flex items-center justify-between gap-3">
            <Link className="flex items-center gap-2 text-xs font-semibold text-(--font-color-green) no-underline transition-colors hover:text-(--font-color-black)" to="/live-feed">
              <img src="/icons/i-arrow-left-green.svg" alt="Icon Arrow Left" />
              Back to Live Feed
            </Link>
            <button
              type="button"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: report.title,
                    text: report.description,
                    url: window.location.href
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                }
              }}
              className="flex shrink-0 items-center gap-2 rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-3 py-1.5 text-xs font-semibold text-(--font-color-black) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              <img src="/icons/i-share.svg" alt="Icon Share" />
              Share
            </button>
          </div>
          <div className="flex flex-col gap-7 lg:flex-row lg:items-start lg:gap-8">
            <div className="flex min-w-0 flex-[2.05] flex-col gap-4">
              <div className="flex flex-col gap-4 rounded-2xl border border-(--border-color-gray) bg-(--bg-color-white) p-4 sm:p-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${statusStyle.className}`}>
                        <img src={statusStyle.icon} alt="" />{report.status || "Submitted"}
                      </span>
                      <span className="flex items-center gap-1.5 font-['IBM_Plex_Mono'] text-xs font-normal text-(--font-color-gray-light)">
                        <img src="/icons/i-clock.svg" alt="Icon Clock" />{formatDate(report.createdAt)}
                      </span>
                    </div>
                  </div>
                  <h1 className="font-['Fraunces'] text-2xl font-semibold leading-[1.15] text-(--font-color-black) sm:text-3xl">{report.title}</h1>
                  <p className="text-sm font-normal leading-[1.7] text-(--font-color-gray)">{report.description}</p>
                </div>
                <div className="flex flex-col gap-3 border-t border-(--border-color-gray) pt-4">
                  <h2 className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-wide text-(--font-color-gray-light)">RESOLUTION PIPELINE</h2>
                  <div className="grid grid-cols-2 gap-1.5 md:grid-cols-4">
                    {pipeline.map((step, index) => (
                      <div key={step.label} className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 ${step.completed ? "border-(--border-color-green) bg-(--bg-color-green-light)" : "border-(--border-color-gray-light) bg-(--bg-color-body-card) opacity-60"}`}>
                        <span className={`font-['IBM_Plex_Mono'] text-[10px] ${step.completed ? "text-(--font-color-green)" : "text-(--font-color-gray-light)"}`}>0{index + 1}</span>
                        <span className={`text-center text-xs font-semibold ${step.completed ? "text-(--font-color-green)" : "text-(--font-color-gray-light)"}`}>{step.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-['Fraunces'] text-lg font-semibold text-(--font-color-black)">Evidence on File</h2>
                  <p className="text-xs text-(--font-color-gray-light)">{evidence.length} attachments</p>
                </div>
                {evidence.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {evidence.map((file) => (
                      <div key={file.id} className="flex flex-col overflow-hidden rounded-xl border border-(--border-color-gray) bg-(--bg-color-white)">
                        {file.type?.startsWith("image/") ? (
                          <button
                            type="button"
                            onClick={() => handleViewImage(file)}
                            className="block w-full cursor-pointer transition-opacity hover:opacity-80"
                            aria-label={`View ${file.name} in a new tab`}
                          >
                            <img
                              className="block aspect-[1.8/1] w-full border-b border-(--border-color-gray) object-cover"
                              src={file.data}
                              alt={file.name}
                            />
                          </button>
                        ) : file.type?.startsWith("video/") ? (
                          <video className="aspect-[1.8/1] w-full border-b border-(--border-color-gray) object-cover" controls src={file.data} />
                        ) : file.type?.startsWith("audio/") ? (
                          <div className="flex aspect-[1.8/1] flex-col items-center justify-center gap-3 border-b border-(--border-color-gray) bg-(--bg-color-green-light) p-4">
                            <img className="h-6 w-6" src="/icons/i-music.svg" alt="Icon Music" />
                            <audio className="w-full" controls src={file.data} />
                          </div>
                        ) : null}
                        <div className="flex flex-col gap-1.5 p-2.5">
                          <h3 className="break-all text-xs font-semibold text-(--font-color-black)">{file.name}</h3>
                          <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">{file.type?.split("/")[0]?.toUpperCase()} · {formatFileSize(file.size)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-(--border-color-gray) bg-(--bg-color-white) p-5 text-center text-xs text-(--font-color-gray-light)">No evidence attached to this report.</div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-['Fraunces'] text-lg font-semibold text-(--font-color-black)">Action History</h2>
                  <p className="text-xs text-(--font-color-gray-light)">Report submission and available status information</p>
                </div>
                <div className="flex flex-col pl-2">
                  {activityHistory.length > 0 ? (
                    activityHistory.map((activity, index) => (
                      <div key={activity.id || index} className="relative flex gap-3 border-l border-(--border-color-gray) pb-5 pl-3 last:border-l-transparent last:pb-0">
                        <div className="absolute -left-2.5 top-0 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-(--border-color-green-light) bg-(--bg-color-white)">
                          <img
                            className="h-3 w-3"
                            src={activity.status === "Rejected" ? "/icons/i-warning-red.svg" : activity.status === "Submitted" ? "/icons/i-user-green.svg" : "/icons/i-check-green.svg"}
                            alt=""
                          />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="text-xs font-semibold text-(--font-color-black)">
                              {activity.status === "Submitted"
                                ? "Report submitted via WargaReport intake"
                                : activity.status === "Assigned"
                                  ? "Report verified and assigned"
                                  : activity.status === "Rejected"
                                    ? "Report rejected"
                                    : activity.status}
                            </h3>
                            <span className="flex items-center gap-1 rounded-full border border-(--border-color-gray) bg-(--bg-color-body-card) px-2 py-0.5 text-xs font-medium text-(--font-color-gray)">
                              {activity.status}
                            </span>
                          </div>
                          <p className="text-xs text-(--font-color-gray-light)">
                            {activity.actor || "Administrator"}
                            <span className="font-['IBM_Plex_Mono'] font-normal"> · {formatDate(activity.createdAt)}</span>
                          </p>
                          <div className="rounded-lg border border-(--border-color-gray) px-2.5 py-2 text-xs leading-relaxed text-(--font-color-gray)">
                            {activity.note || "-"}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="relative flex gap-3 pl-3 before:absolute before:top-0 before:bottom-0 before:left-0 before:w-px before:bg-(--border-color-gray)">
                      <div className="absolute -left-2.5 top-0 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-(--border-color-green-light) bg-(--bg-color-white)">
                        <img className="h-3 w-3" src="/icons/i-user-green.svg" alt="Icon User" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <h3 className="text-xs font-semibold text-(--font-color-black)">Report submitted via WargaReport intake</h3>
                        <p className="text-xs text-(--font-color-gray-light)">{reporterName} <span className="font-['IBM_Plex_Mono'] font-normal">· {formatDate(report.createdAt)}</span></p>
                        <div className="rounded-lg border border-(--border-color-gray) px-2.5 py-2 text-xs leading-relaxed text-(--font-color-gray)">Citizen submitted this report through the WargaReport intake form.</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <aside className="flex min-w-0 flex-1 flex-col">
              <div className="flex flex-col gap-3 rounded-[14px] border border-(--border-color-gray) bg-(--bg-color-white) p-4 sm:p-5">
                <div className="flex flex-col gap-1.5 border-b border-(--border-color-gray) pb-3">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[0.08em] text-(--font-color-gray-light)">TRACKING CODE</span>
                  <h2 className="break-all font-['IBM_Plex_Mono'] text-xl font-semibold text-(--font-color-green) sm:text-2xl">{report.reference}</h2>
                </div>
                <div className="flex flex-col gap-1.5 border-b border-(--border-color-gray) pb-3">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[0.08em] text-(--font-color-gray-light)">ASSIGNED AUTHORITY</span>
                  <p className="text-sm font-semibold leading-relaxed text-(--font-color-black)">{agencyName}</p>
                </div>
                <div className="flex flex-col gap-1.5 border-b border-(--border-color-gray) pb-3">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[0.08em] text-(--font-color-gray-light)">ASSIGNED OFFICER</span>
                  <p className="text-sm font-semibold leading-relaxed text-(--font-color-black)">{assignedOfficer}</p>
                </div>
                <div className="flex flex-col gap-1.5 border-b border-(--border-color-gray) pb-3">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[0.08em] text-(--font-color-gray-light)">PRIORITY</span>
                  <p className="text-sm font-semibold text-(--font-color-black)">{report.priority || "-"}</p>
                </div>
                <div className="flex flex-col gap-1.5 border-b border-(--border-color-gray) pb-3">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[0.08em] text-(--font-color-gray-light)">SLA TARGET</span>
                  <p className="text-sm font-semibold text-(--font-color-black)">{report.slaHours ? `${report.slaHours} hours` : "-"}</p>
                  <span className="text-xs text-(--font-color-gray-light)">Due: {formatDate(report.dueAt)}</span>
                </div>
                <div className="flex flex-col gap-1.5 border-b border-(--border-color-gray) pb-3">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[0.08em] text-(--font-color-gray-light)">CATEGORY</span>
                  <p className="text-sm font-semibold text-(--font-color-black)">
                    {typeof report.category === "object"
                      ? report.category?.name || report.category?.title || "-"
                      : report.category || "-"}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5 border-b border-(--border-color-gray) pb-3">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[0.08em] text-(--font-color-gray-light)">LOCATION</span>
                  <div className="flex items-start gap-1.5">
                    <img className="mt-0.5 h-3.5 w-3.5 shrink-0" src="/icons/i-map-pin.svg" alt="Icon Location" />
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="text-xs font-semibold leading-relaxed text-(--font-color-black)">{report.location?.address || "-"}</span>
                      <span className="text-xs text-(--font-color-gray-light)">{report.location?.district || "-"}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 border-b border-(--border-color-gray) pb-3">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[0.08em] text-(--font-color-gray-light)">REPORTED ON</span>
                  <p className="font-['IBM_Plex_Mono'] text-sm font-semibold text-(--font-color-black)">{formatDate(report.createdAt)}</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[0.08em] text-(--font-color-gray-light)">REPORTED BY</span>
                  <p className="text-sm font-semibold text-(--font-color-black)">{reporterName}</p>
                </div>
                <Link className="mt-1 flex items-center justify-center rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-3 py-2.5 text-center text-xs font-semibold text-(--font-color-white) no-underline transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)" to="/user/topic">Report similar issue nearby</Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default DetailReport;