import { useAuth } from "../context/AuthContext";
import { Outlet } from "react-router-dom";

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Welcome, {user?.username}! 🎉</h1>
      <div className="mt-4">
        <Outlet />
      </div>
    </div>
  );
}
