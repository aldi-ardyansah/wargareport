import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/slices/authSlice";
import { selectReports } from "../store/slices/reportSlice";

function NavUser() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [readNotifications, setReadNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("readNotifications")) || [];
    } catch {
      return [];
    }
  });

  const { currentUser } = useSelector((state) => state.auth);
  const reports = useSelector(selectReports);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleNotificationsUpdated = (event) => {
      setReadNotifications(event.detail);
    };

    window.addEventListener("notificationsUpdated", handleNotificationsUpdated);

    return () => {
      window.removeEventListener("notificationsUpdated", handleNotificationsUpdated);
    };
  }, []);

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

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const getLinkClass = (path) => {
    return `rounded-full border border-transparent px-3 py-2 font-['Public_Sans'] text-xs font-medium transition-colors sm:text-sm ${
      isActive(path)
        ? "border-(--border-color-green) bg-(--bg-color-green) text-(--font-color-white)"
        : "text-(--font-color-gray) hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
    }`;
  };

  const userReports = reports.filter((report) => report.userId === currentUser?.id);

  const unreadCount = userReports.reduce((total, report) => {
    return total + (report.activityHistory || []).filter((activity) => {
      const notificationId = `${report.id}-${activity.id}`;
      return !readNotifications.includes(notificationId);
    }).length;
  }, 0);

  return (
    <header>
      <nav className="fixed top-0 z-1000 flex w-full flex-col items-center justify-between gap-2.5 border-b border-(--border-color-gray) bg-(--bg-color-white) px-6 py-3 lg:flex-row lg:px-25">
        <div className="flex w-full items-center justify-between lg:w-auto">
          <div className="flex items-center gap-2">
            <img src="/icons/logo.svg" alt="Logo" />
            <Link className="font-['Fraunces'] text-lg font-bold text-(--font-color-black)" to="/">WargaReport</Link>
          </div>
          <button type="button" onClick={() => setIsMenuOpen(!isMenuOpen)} className="lg:hidden">
            <img src="/icons/i-hamburger.svg" alt="Icon Hamburger" />
          </button>
        </div>

        <div className={`${isMenuOpen ? "flex" : "hidden"} w-full flex-row flex-wrap items-center justify-center gap-4 lg:flex lg:w-auto lg:gap-3`}>
          <Link className={getLinkClass("/live-feed")} to="/live-feed" onClick={() => setIsMenuOpen(false)}>Live Feed</Link>
          <Link className={getLinkClass("/track")} to="/track" onClick={() => setIsMenuOpen(false)}>Track</Link>
          <Link className={getLinkClass("/help")} to="/help" onClick={() => setIsMenuOpen(false)}>How it works</Link>
          <Link
            className={`rounded-full border border-transparent px-3 py-2 font-['Public_Sans'] text-xs font-medium transition-colors sm:text-sm ${
              ["/user/list-complaint", "/user/profile", "/user/notification-settings", "/user/data-export", "/user/security"].some((path) => isActive(path))
                ? "border-(--border-color-green) bg-(--bg-color-green) text-(--font-color-white)"
                : "text-(--font-color-gray) hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            }`}
            to="/user/list-complaint"
            onClick={() => setIsMenuOpen(false)}
          >
            My Reports
          </Link>
        </div>

        <div className={`${isMenuOpen ? "flex" : "hidden"} w-full flex-row flex-wrap items-center justify-center gap-4 lg:flex lg:w-auto`}>
          <Link
            to="/user/notification"
            onClick={() => setIsMenuOpen(false)}
            className="relative flex items-center justify-center rounded-full border border-transparent p-2 transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light)"
          >
            <img src="/icons/i-notifications.svg" alt="Icon Notifications" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-(--bg-color-white) bg-(--bg-color-green)" />
            )}
          </Link>

          <div className="group relative">
            <span className="flex cursor-pointer items-center gap-2 rounded-full border border-(--border-color-gray) px-2 py-1 transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light)">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-(--border-color-green) bg-(--bg-color-green-light) font-['IBM_Plex_Mono'] text-xs font-medium text-(--font-color-green)">
                {currentUser?.profileImage ? (
                  <img src={currentUser.profileImage} alt="Profile" className="h-full w-full object-cover" />
                ) : initials}
              </div>
              <div className="flex flex-col">
                <span className="font-['Public_Sans'] text-xs font-semibold text-(--font-color-black)">{currentUser?.name}</span>
                <span className="font-['IBM_Plex_Mono'] text-[10px] text-(--font-color-gray)">Citizen</span>
              </div>
              <img src="/icons/i-chevron-down.svg" alt="" />
            </span>

            <div className="invisible absolute right-0 top-full z-20 mt-2 w-55 rounded-xl border border-(--border-color-gray) bg-(--bg-color-white) opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100">
              <div className="flex flex-col gap-1 border-b border-(--border-color-gray) p-4">
                <span className="font-['Public_Sans'] text-sm font-semibold text-(--font-color-black)">{currentUser?.name}</span>
                <span className="font-['IBM_Plex_Mono'] text-[10px] text-(--font-color-gray)">{currentUser?.email}</span>
              </div>
              <Link
                to="/user/list-complaint"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-2 border-b border-(--border-color-gray) px-4 py-3 font-['Public_Sans'] text-xs text-(--font-color-gray) transition-colors hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
              >
                <img src="/icons/i-user.svg" alt="" />
                My Filed Reports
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

          <Link
            className={`flex items-center gap-2 rounded-full border border-(--border-color-green) px-4 py-2 font-['Public_Sans'] text-xs font-semibold transition-colors ${
              isActive("/user/topic")
                ? "bg-(--bg-color-green) text-(--font-color-white)"
                : "bg-(--bg-color-green) text-(--font-color-white) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            }`}
            to="/user/topic"
            onClick={() => setIsMenuOpen(false)}
          >
            <img src="/icons/i-plus.svg" alt="Icon Plus" />Report an Issue
          </Link>
        </div>
      </nav>
    </header>
  );
}

export default NavUser;