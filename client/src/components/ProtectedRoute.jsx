import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore.js";

export default function ProtectedRoute({ children, role }) {
  const user = useAuthStore((state) => state.user);
  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}
