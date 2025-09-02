import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/AuthContext";
import { Outlet, useLocation } from "react-router-dom";

export default function Layout() {
  const { user } = useAuth();
  const location = useLocation();

  // Hide Navbar/Sidebar on login/register page
  if (location.pathname === "/login") {
    return <Outlet />;
  }

  return (
    <div className="flex h-screen">
      <Navbar />
      <Sidebar role={user?.role} />
      <main className="flex-1 p-6 ml-64 mt-16">
        <Outlet />
      </main>
    </div>
  );
}
