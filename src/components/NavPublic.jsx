import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { resetJustLoggedOut } from "../features/auth/authSlice";
import ModalLogin from "./ModalLogin";
import ModalRegister from "./ModalRegister";
import NavUser from "./NavUser";
import NavAdmin from "./NavAdmin";

function NavPublic() {
  const [activeModal, setActiveModal] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { currentUser, justLoggedOut } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();

  const isLoginOpen = activeModal === "login" || Boolean(location.state?.from);

  useEffect(() => {
    if (justLoggedOut) {
      dispatch(resetJustLoggedOut());
    }
  }, [justLoggedOut, dispatch]);

  function handleCloseModal() {
    setActiveModal(null);

    if (location.state?.from) {
      navigate("/", { replace: true, state: null });
    }
  }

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

  if (currentUser?.role === "user") {
    return <NavUser />;
  }

  if (currentUser?.role === "admin") {
    return <NavAdmin />;
  }

  return (
    <header>
      <nav className="fixed top-0 z-1000 flex w-full flex-col items-center justify-between gap-2.5 border-b border-(--border-color-gray) bg-(--bg-color-white) px-6 py-3 lg:flex-row lg:px-25">
        <div className="flex w-full items-center justify-between lg:w-auto">
          <div className="flex items-center gap-2">
            <img src="/icons/logo.svg" alt="Logo" />
            <Link
              className="font-['Fraunces'] text-lg font-bold text-(--font-color-black)"
              to="/"
            >
              WargaReport
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="cursor-pointer transition-colors hover:opacity-70 lg:hidden"
          >
            <img src="/icons/i-hamburger.svg" alt="Icon Hamburger" />
          </button>
        </div>
        <div className={`${isMenuOpen ? "flex" : "hidden"} w-full flex-row flex-wrap items-center justify-center gap-4 lg:flex lg:w-auto lg:gap-3`}>
          <Link
            className={getLinkClass("/live-feed")}
            to="/live-feed"
            onClick={() => setIsMenuOpen(false)}
          >
            Live Feed
          </Link>
          <Link
            className={getLinkClass("/track")}
            to="/track"
            onClick={() => setIsMenuOpen(false)}
          >
            Track
          </Link>
          <Link
            className={getLinkClass("/help")}
            to="/help"
            onClick={() => setIsMenuOpen(false)}
          >
            How it works
          </Link>
        </div>
        <div className={`${isMenuOpen ? "flex" : "hidden"} w-full flex-row flex-wrap items-center justify-center gap-3 lg:flex lg:w-auto`}>
          <>
            <button
              type="button"
              onClick={() => {
                setActiveModal("login");
                setIsMenuOpen(false);
              }}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-transparent px-4 py-2 font-['Public_Sans'] text-xs font-semibold text-(--font-color-gray) transition-colors hover:border-(--border-color-green) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
            >
              <img src="/icons/i-log-in.svg" alt="Icon Login" />
              Sign In
            </button>
            <Link
              to="/user/topic"
              onClick={() => setIsMenuOpen(false)}
              className={`flex items-center gap-2 rounded-full border border-(--border-color-green) px-4 py-2 font-['Public_Sans'] text-xs font-semibold transition-colors ${
                isActive("/user/topic")
                  ? "bg-(--bg-color-green) text-(--font-color-white)"
                  : "bg-(--bg-color-green) text-(--font-color-white) hover:bg-(--bg-color-green-light) hover:text-(--font-color-green)"
              }`}
            >
              <img src="/icons/i-plus.svg" alt="Icon Plus" />
              Report
            </Link>
          </>
        </div>
      </nav>

      <ModalLogin
        isOpen={isLoginOpen}
        onClose={handleCloseModal}
        onSwitchToRegister={() => setActiveModal("register")}
      />

      <ModalRegister
        isOpen={activeModal === "register"}
        onClose={() => setActiveModal(null)}
        onSwitchToLogin={() => setActiveModal("login")}
      />
    </header>
  );
}

export default NavPublic;