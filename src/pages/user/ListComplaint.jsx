import { Link } from "react-router";
import { useSelector } from "react-redux";
import NavLogin from "../../components/NavUser";
import Footer from "../../components/Footer";

function ListComplaint() {
  const reports = useSelector((state) => state.report.reports);
  const currentUser = useSelector((state) => state.auth.currentUser);
  const agencies = useSelector((state) => state.agency.agencies);

  const userReports = reports
    .filter((report) => String(report.userId) === String(currentUser?.id))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit"
    });
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "submitted":
        return {
          className: "border-(--border-color-gray-light) bg-(--bg-color-body) text-(--font-color-gray)",
          icon: "/icons/i-clock.svg"
        };

      case "assigned":
        return {
          className: "border-(--border-color-blue-light) bg-(--bg-color-blue-light) text-(--font-color-blue)",
          icon: "/icons/i-user-check.svg"
        };

      case "in review":
        return {
          className: "border-(--border-color-gray-light) bg-(--bg-color-orange-light) text-(--font-color-gray)",
          icon: "/icons/i-search.svg"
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

  return (
    <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
      <NavLogin />
      <main className="mx-auto w-[90%] px-4 pt-25 md:px-9">
        <div className="flex flex-col gap-6 py-2">
          <div className="flex flex-col gap-2">
            <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-[1px] text-(--font-color-gray-light)">
              CITIZEN MANAGEMENT
            </span>
            <h1 className="font-['Fraunces'] text-3xl font-semibold text-(--font-color-black) sm:text-4xl">
              Account & Case History
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 border-b border-(--border-color-gray-light) py-2">
            <Link
              to="/user/list-complaint"
              className="rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-sm font-semibold text-(--font-color-white) transition-colors"
            >
              My complaints
            </Link>
            <Link
              to="/user/profile"
              className="rounded-full border border-transparent px-4 py-2 text-sm text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Profile
            </Link>
            <Link
              to="/user/notification-settings"
              className="rounded-full border border-transparent px-4 py-2 text-sm text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Notifications
            </Link>
            <Link
              to="/user/data-export"
              className="rounded-full border border-transparent px-4 py-2 text-sm text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Privacy & data
            </Link>
            <Link
              to="/user/security"
              className="rounded-full border border-transparent px-4 py-2 text-sm text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              Security
            </Link>
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-['IBM_Plex_Mono'] text-xs tracking-wider text-(--font-color-gray-light) sm:text-sm">
                YOUR TRACKED RECORDS ({userReports.length})
              </span>
              <Link
                to="/user/topic"
                className="flex items-center gap-2 rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-xs font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
              >
                <img src="/icons/i-plus.svg" alt="Icon Plus" />
                File new complaint
              </Link>
            </div>
            <div className="w-full overflow-x-auto overflow-y-hidden rounded-[18px] border border-(--border-color-gray-light)">
              <div className="min-w-225">
                <div className="grid grid-cols-[0.9fr_3.2fr_1.7fr_1fr_1.5fr_0.6fr] gap-3 border-b border-(--border-color-gray-light) bg-(--bg-color-body) px-3 py-3">
                  <span className="font-['IBM_Plex_Mono'] text-[11px] font-medium tracking-wide text-(--font-color-gray)">
                    CASE ID
                  </span>
                  <span className="font-['IBM_Plex_Mono'] text-[11px] font-medium tracking-wide text-(--font-color-gray)">
                    TITLE / LOCATION
                  </span>
                  <span className="font-['IBM_Plex_Mono'] text-[11px] font-medium tracking-wide text-(--font-color-gray)">
                    AGENCY
                  </span>
                  <span className="font-['IBM_Plex_Mono'] text-[11px] font-medium tracking-wide text-(--font-color-gray)">
                    STATUS
                  </span>
                  <span className="font-['IBM_Plex_Mono'] text-[11px] font-medium tracking-wide text-(--font-color-gray)">
                    SLA TARGET
                  </span>
                  <span className="font-['IBM_Plex_Mono'] text-[11px] font-medium tracking-wide text-(--font-color-gray)">
                    LAST UPDATE
                  </span>
                </div>

                {userReports.length > 0 ? (
                  userReports.map((report) => {
                    const statusStyle = getStatusStyle(report.status);
                    const assignedAgency = agencies.find(
                      (agency) => String(agency.id) === String(report.agencyId)
                    );
                    const agencyName = assignedAgency?.name || report.agency || report.category?.bureau || "-";
                    const slaTarget = report.slaHours
                      ? `${report.slaHours}h`
                      : report.category?.target || "-";

                    return (
                      <div
                        key={report.id}
                        className="grid grid-cols-[0.9fr_3.2fr_1.7fr_1fr_1.5fr_0.6fr] items-center gap-3 border-b border-(--border-color-gray-light) bg-(--bg-color-white) px-3 py-4 last:border-b-0"
                      >
                        <span className="wrap-break-word font-['IBM_Plex_Mono'] text-xs font-medium text-(--font-color-green)">
                          {report.reference}
                        </span>
                        <div className="flex flex-col gap-2">
                          <Link
                            to={`/detail-report/${report.id}`}
                            className="wrap-break-word text-xs font-semibold leading-normal text-(--font-color-black) transition-colors hover:text-(--font-color-green)"
                          >
                            {report.anonymous ? "Warga Anonim" : report.title}
                          </Link>
                          <span className="wrap-break-word text-xs leading-normal text-(--font-color-gray-light)">
                            {report.location?.address || "-"}
                          </span>
                        </div>
                        <span className="wrap-break-word text-xs leading-normal text-(--font-color-gray)">
                          {agencyName}
                        </span>
                        <span className={`flex w-fit items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium ${statusStyle.className}`}>
                          <img src={statusStyle.icon} alt="" />
                          {report.status || "Submitted"}
                        </span>
                        <span className="wrap-break-word font-['IBM_Plex_Mono'] text-xs leading-normal text-(--font-color-gray-light)">
                          {slaTarget}
                        </span>
                        <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                          {formatDate(report.updatedAt || report.createdAt)}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 bg-(--bg-color-white) px-4 py-12 text-center">
                    <span className="font-['Fraunces'] text-xl font-semibold text-(--font-color-black)">
                      No complaints yet
                    </span>
                    <p className="max-w-md text-sm leading-relaxed text-(--font-color-gray)">
                      You have not submitted any reports. Start by reporting an issue in your community.
                    </p>
                    <Link
                      to="/user/topic"
                      className="mt-2 flex items-center gap-2 rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2.5 text-sm font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                    >
                      <img src="/icons/i-plus.svg" alt="Icon Plus" />
                      File new complaint
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default ListComplaint;