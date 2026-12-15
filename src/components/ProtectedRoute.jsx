import { Navigate, Outlet, useLocation } from "react-router";
import { useSelector } from "react-redux";

function ProtectedRoute({ allowedRole }) {
  const { currentUser, justLoggedOut } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!currentUser) {
    return (
      <Navigate
        to="/"
        state={justLoggedOut ? null : { from: location }}
        replace
      />
    );
  }

  if (currentUser.role !== allowedRole) {
    const redirectPath = {
      admin: "/admin/escalation-desk",
      user: "/user/topic",
      officer: "/officer/officer-assigned-queue"
    };

    return (
      <Navigate
        to={redirectPath[currentUser.role] || "/"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;