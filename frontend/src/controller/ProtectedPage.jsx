import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({
  children,
  allowedRoles = []
}) {
  const token = localStorage.getItem("token");
  const location = useLocation();

  if (!token) {
    return (
      <Navigate
        to="/"
        state={{ from: location }}
        replace
      />
    );
  }

  try {
    const payload = JSON.parse(
      atob(token.split(".")[1])
    );

    if (
      allowedRoles.length > 0 &&
      !allowedRoles.includes(payload.role)
    ) {
      return <Navigate to="/" replace />;
    }

    return children;
  } catch (err) {
    localStorage.removeItem("token");
    return <Navigate to="/" replace />;
  }
}