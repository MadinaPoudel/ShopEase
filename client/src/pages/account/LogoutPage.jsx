import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";

export default function LogoutPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    logout().then(() => navigate("/", { replace: true }));
  }, [logout, navigate]);

  return (
    <div className="min-h-screen px-4 py-20 text-center text-sm text-gray-500">
      Logging out...
    </div>
  );
}
