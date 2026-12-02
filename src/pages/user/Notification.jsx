import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { selectReports } from "../../features/report/reportSlice";
import NavLogin from "../../components/NavUser";
import Footer from "../../components/Footer";

const READ_NOTIFICATIONS_KEY = "readNotifications";

function getStoredReadNotifications() {
  try {
    const stored = localStorage.getItem(READ_NOTIFICATIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function formatTime(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getNotificationTitle(status) {
  switch (status) {
    case "Submitted":
      return "Report received — verification pending";
    case "Assigned":
      return "Your report has been assigned";
    case "Rejected":
      return "Your report has been rejected";
    case "In review":
      return "Status changed to In review";
    case "Resolved":
      return "Your report has been resolved";
    default:
      return `Report status updated to ${status}`;
  }
}

function Notification() {
  const reports = useSelector(selectReports);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const [activeCategory, setActiveCategory] = useState("All");
  const [readNotifications, setReadNotifications] = useState(
    getStoredReadNotifications
  );
  const [selectedNotificationId, setSelectedNotificationId] = useState(null);

  const categories = ["All", "Unread", "Status", "Replies"];

  const userReports = useMemo(
    () =>
      reports.filter(
        (report) => report.userId === currentUser?.id
      ),
    [reports, currentUser]
  );

  const notifications = useMemo(() => {
    return userReports
      .flatMap((report) =>
        (report.activityHistory || []).map((activity) => ({
          id: `${report.id}-${activity.id}`,
          reportId: report.id,
          reference: report.reference,
          reportTitle: report.title,
          status: activity.status,
          note: activity.note,
          actor: activity.actor,
          createdAt: activity.createdAt,
          bureau:
            report.agency ||
            report.category?.bureau ||
            "Municipal Agency",
          address:
            report.location?.address ||
            "Location not specified",
          type: "Status"
        }))
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [userReports]);

  useEffect(() => {
    try {
      localStorage.setItem(
        READ_NOTIFICATIONS_KEY,
        JSON.stringify(readNotifications)
      );
    } catch {
      console.log("Unable to save notification read status.");
    }
  }, [readNotifications]);

  const filteredNotifications = notifications.filter((notification) => {
    switch (activeCategory) {
      case "Unread":
        return !readNotifications.includes(notification.id);

      case "Status":
        return notification.type === "Status";

      case "Replies":
        return notification.type === "Reply";

      default:
        return true;
    }
  });

  const selectedNotification =
    filteredNotifications.find(
      (notification) => notification.id === selectedNotificationId
    ) || filteredNotifications[0];

  const unreadCount = notifications.filter(
    (notification) => !readNotifications.includes(notification.id)
  ).length;

  const handleSelectNotification = (notification) => {
    setSelectedNotificationId(notification.id);

    if (!readNotifications.includes(notification.id)) {
      setReadNotifications((previous) => [
        ...previous,
        notification.id
      ]);
    }
  };

  const handleMarkAllAsRead = () => {
    setReadNotifications((previous) => [
      ...new Set([
        ...previous,
        ...notifications.map((notification) => notification.id)
      ])
    ]);
  };

  return (
    <div className="min-h-screen bg-(--bg-color-body) font-['Public_Sans']">
      <NavLogin />

      <main className="mx-auto w-[90%] px-4 pt-25 md:px-9">
        <div className="mx-auto max-w-1100px">
          <div className="mb-5 border-b border-(--border-color-gray-light) pb-3">
            <span className="font-['IBM_Plex_Mono'] text-xs tracking-wider text-(--font-color-gray-light)">
              ALERTS & ACTIVITY
            </span>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-['Fraunces'] text-3xl font-semibold text-(--font-color-black) sm:text-4xl">
                  Notifications
                </h1>

                {unreadCount > 0 && (
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-(--bg-color-green-light) px-2 font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-green)">
                    {unreadCount}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleMarkAllAsRead}
                disabled={unreadCount === 0}
                className="flex cursor-pointer items-center gap-2 text-sm font-medium text-(--font-color-green) transition-colors hover:text-(--font-color-gray) disabled:cursor-not-allowed disabled:opacity-50"
              >
                <img src="/icons/i-check-green.svg" alt="Icon Check" />
                Mark all as read
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="mr-1 font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                FILTER:
              </span>

              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`cursor-pointer rounded-full border px-3 py-2 text-xs transition-colors sm:px-4 ${
                    activeCategory === category
                      ? "border-(--border-color-green) bg-(--bg-color-green) font-semibold text-(--font-color-white)"
                      : "border-(--border-color-gray-light) bg-(--bg-color-white) text-(--font-color-black) hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="flex h-fit flex-col overflow-hidden rounded-2xl border border-(--border-color-gray-light) bg-(--bg-color-white)">
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((notification) => {
                  const isRead = readNotifications.includes(notification.id);
                  const isSelected =
                    selectedNotification?.id === notification.id;

                  return (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() =>
                        handleSelectNotification(notification)
                      }
                      className={`cursor-pointer border-b border-(--border-color-gray-light) p-4 text-left transition-colors last:border-b-0 sm:p-5 ${
                        isSelected
                          ? "border-l-4 border-l-(--border-color-green) bg-(--bg-color-green-light)"
                          : "hover:bg-(--bg-color-body)"
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-green)">
                          {notification.reference}
                        </span>

                        <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                          {formatTime(notification.createdAt)}
                        </span>
                      </div>

                      <div className="mb-2 text-xs font-semibold text-(--font-color-black)">
                        {getNotificationTitle(notification.status)}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-(--font-color-gray-light)">
                          {notification.type === "Reply"
                            ? "Reply"
                            : "Status Change"}
                        </span>

                        {!isRead && (
                          <span className="size-2 rounded-full bg-(--bg-color-green)" />
                        )}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="flex flex-col items-center px-5 py-12 text-center">
                  <span className="font-['Fraunces'] text-lg font-semibold text-(--font-color-black)">
                    No notifications
                  </span>

                  <p className="mt-2 text-sm leading-relaxed text-(--font-color-gray)">
                    {activeCategory === "Unread"
                      ? "You are all caught up. There are no unread notifications."
                      : activeCategory === "Replies"
                        ? "You do not have any reply notifications yet."
                        : "Notifications will appear here when there is new activity on your reports."}
                  </p>
                </div>
              )}
            </div>

            <div className="h-fit overflow-hidden rounded-2xl border border-(--border-color-gray-light) bg-(--bg-color-white) p-4 sm:p-6">
              {selectedNotification ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--border-color-gray-light) pb-4">
                    <div className="flex min-w-0 flex-col gap-2">
                      <span className="font-['IBM_Plex_Mono'] text-xs font-medium tracking-wider text-(--font-color-gray-light)">
                        INCIDENT REFERENCE
                      </span>

                      <span className="font-['IBM_Plex_Mono'] text-base font-semibold text-(--font-color-green) sm:text-lg">
                        {selectedNotification.reference}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-(--border-color-gray-light) bg-(--bg-color-body) px-3 py-1">
                      <img src="/icons/i-clock.svg" alt="Icon Clock" />

                      <span className="text-sm text-(--font-color-black)">
                        {selectedNotification.status}
                      </span>
                    </div>
                  </div>

                  <div className="py-4">
                    <div className="mb-4 flex flex-col gap-1">
                      <h2 className="font-['Fraunces'] text-xl font-semibold text-(--font-color-black)">
                        {getNotificationTitle(selectedNotification.status)}
                      </h2>

                      <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                        Dispatched {formatDate(selectedNotification.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3 rounded-xl border border-(--border-color-gray-light) bg-(--bg-color-body) p-4">
                      <div>
                        <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                          REPORT TITLE
                        </span>

                        <p className="mt-1 text-sm font-semibold text-(--font-color-black)">
                          {selectedNotification.reportTitle}
                        </p>
                      </div>

                      <div>
                        <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                          RESPONSIBLE BUREAU
                        </span>

                        <p className="mt-1 text-sm text-(--font-color-black)">
                          {selectedNotification.bureau}
                        </p>
                      </div>

                      <div>
                        <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                          LOCATION
                        </span>

                        <p className="mt-1 text-sm text-(--font-color-black)">
                          {selectedNotification.address}
                        </p>
                      </div>

                      <div>
                        <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                          ACTIVITY DETAILS
                        </span>

                        <p className="mt-1 text-sm leading-[1.7] text-(--font-color-black)">
                          {selectedNotification.note ||
                            "The report status has been updated."}
                        </p>
                      </div>

                      <div>
                        <span className="font-['IBM_Plex_Mono'] text-xs text-(--font-color-gray-light)">
                          UPDATED BY
                        </span>

                        <p className="mt-1 text-sm text-(--font-color-black)">
                          {selectedNotification.actor || "Administrator"}
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/track"
                      className="mt-4 flex w-fit flex-wrap items-center gap-3 rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-4 py-2 text-sm font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                    >
                      Open complaint tracking record
                      <img
                        src="/icons/i-arrow-right.svg"
                        alt="Icon Arrow Right"
                      />
                    </Link>
                  </div>
                </>
              ) : (
                <div className="flex min-h-60 flex-col items-center justify-center text-center">
                  <span className="font-['Fraunces'] text-lg font-semibold text-(--font-color-black)">
                    Select a notification
                  </span>

                  <p className="mt-2 text-sm text-(--font-color-gray)">
                    Select a notification from the list to view its details.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Notification;