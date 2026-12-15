import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { selectReports } from "../store/slices/reportSlice";
import { logout } from "../store/slices/authSlice";

const READ_NOTIFICATIONS_KEY = "adminReadNotifications";

function getStoredReadNotifications() {
  try {
    const stored = localStorage.getItem(READ_NOTIFICATIONS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function NavAdmin() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [readNotifications, setReadNotifications] = useState(
    getStoredReadNotifications
  );

  const { currentUser } = useSelector((state) => state.auth);
  const reports = useSelector(selectReports);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const handleNotificationsUpdated = (event) => {
      setReadNotifications(
        Array.isArray(event.detail) ? event.detail : []
      );
    };

    const handleStorageChange = (event) => {
      if (event.key === READ_NOTIFICATIONS_KEY) {
        setReadNotifications(getStoredReadNotifications());
      }
    };

    window.addEventListener(
      "adminNotificationsUpdated",
      handleNotificationsUpdated
    );

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener(
        "adminNotificationsUpdated",
        handleNotificationsUpdated
      );

      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const notifications = reports.flatMap((report) =>
    (report.activityHistory || []).map((activity) => ({
      id: `${report.id}-${activity.id}`
    }))
  );

  const unreadCount = notifications.filter(
    (notification) => !readNotifications.includes(notification.id)
  ).length;

  function handleLogout() {
    dispatch(logout());
    navigate("/", { replace: true, state: null });
  }

  const initials = currentUser?.name
    ?.split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header>
      <nav className="fixed top-0 z-1000 w-full border-b border-(--border-color-gray) bg-(--bg-color-white) px-6 py-3 sm:px-6 lg:px-25">
        <div className="relative mx-auto flex w-full flex-col items-center gap-3 lg:grid lg:grid-cols-3">
          <div className="flex w-full items-center justify-between lg:w-auto">
            <Link to="/" className="flex items-center gap-2">
              <img src="/icons/logo.svg" alt="Logo" />

              <span className="font-['Fraunces'] text-lg font-bold text-(--font-color-black)">
                WargaReport
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="cursor-pointer transition-colors hover:opacity-70 lg:hidden"
            >
              <img src="/icons/i-hamburger.svg" alt="Icon Hamburger" />
            </button>
          </div>

          <div
            className={`${isMenuOpen ? "flex" : "hidden"} order-2 w-full flex-row flex-wrap items-center justify-center gap-4 lg:order-0 lg:col-start-3 lg:flex lg:w-auto lg:justify-end lg:gap-6`}
          >
            <Link
              to="/admin/escalation-desk"
              onClick={() => setIsMenuOpen(false)}
              className="lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2"
            >
              <div className="flex items-center gap-2 rounded-full border border-(--border-color-green) bg-(--bg-color-green) px-3 py-2 font-['Public_Sans'] text-xs font-semibold text-(--font-color-white) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green) sm:text-sm">
                <img src="/icons/i-shield-white.svg" alt="Icon Shield" />
                Admin Console
              </div>
            </Link>

            <Link
              to="/admin/notification"
              onClick={() => setIsMenuOpen(false)}
              className="relative flex items-center justify-center rounded-full border border-transparent p-2 transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light)"
            >
              <img src="/icons/i-bell.svg" alt="Icon Notifications" />

              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-(--bg-color-white) bg-(--bg-color-green) px-1 font-['IBM_Plex_Mono'] text-[10px] font-semibold text-(--font-color-white)">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>

            <div className="group relative">
              <button
                type="button"
                className="flex items-center gap-2 rounded-full border border-(--border-color-gray) bg-(--bg-color-white) px-2 py-1 transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) sm:gap-3"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-(--border-color-green) bg-(--bg-color-green-light) font-['IBM_Plex_Mono'] text-xs font-semibold text-(--font-color-green)">
                  {initials}
                </span>

                <span className="flex flex-col items-start">
                  <span className="font-['Public_Sans'] text-xs font-semibold text-(--font-color-black)">
                    {currentUser?.name}
                  </span>

                  <span className="font-['Public_Sans'] text-xs text-(--font-color-green)">
                    Admin
                  </span>
                </span>

                <img
                  className="hidden sm:block"
                  src="/icons/i-chevron-down.svg"
                  alt=""
                />
              </button>

              <div className="invisible absolute right-0 top-full z-20 mt-2 w-55 rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100">
                <div className="flex flex-col gap-1 border-b border-(--border-color-gray) p-4">
                  <span className="font-['Public_Sans'] text-sm font-semibold text-(--font-color-black)">
                    {currentUser?.name}
                  </span>

                  <span className="font-['Public_Sans'] text-xs text-(--font-color-green)">
                    Admin
                  </span>
                </div>

                <Link
                  to="/admin/officer-accounts"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 border-b border-(--border-color-gray) px-4 py-3 font-['Public_Sans'] text-xs text-(--font-color-gray) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
                >
                  <img src="/icons/i-user.svg" alt="" />
                  Officer Accounts
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-b-xl border border-transparent px-4 py-3 text-left font-['Public_Sans'] text-xs text-(--font-color-red) transition-colors hover:bg-(--bg-color-red-light)"
                >
                  <img src="/icons/i-log-out.svg" alt="" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

export default NavAdmin;