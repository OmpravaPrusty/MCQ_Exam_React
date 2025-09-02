// src/components/Navbar.tsx
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { logout } = useAuth();
  return (
    <nav className="fixed top-0 left-0 w-full bg-blue-600 text-white shadow-md z-50 h-16 flex items-center">
      <div className="container mx-auto flex items-center justify-between px-6">
        {/* Logo / Brand */}
        <Link to="/dashboard" className="text-xl font-bold">
          MCQ EXAM
        </Link>
        {/* Logout */}
        <button
          onClick={logout}
          className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
