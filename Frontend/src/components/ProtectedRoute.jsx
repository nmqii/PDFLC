import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, role, loading, loadingRole } = useAuth();

  if (loading || (user && loadingRole)) {
    return (
      <div className="px-6 py-12">
        <p className="text-gray-600">Memeriksa akses...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!role) {
    return (
      <div className="px-6 py-12">
        <p className="text-red-600">
          Role akun tidak ditemukan. Silakan periksa profil akun.
        </p>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === "admin") {
      return <Navigate to="/admin" replace />;
    }

    if (role === "cs") {
      return <Navigate to="/cs" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  if (!allowedRoles && role === "cs") {
    return <Navigate to="/cs" replace />;
  }

  if (!allowedRoles && role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

export default ProtectedRoute;
