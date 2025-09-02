import { Link } from "react-router-dom";

type SidebarProps = {
  role?: "admin" | "student";
};

export default function Sidebar({ role }: SidebarProps) {
  return (
    <aside className="fixed left-0 top-16 w-64 h-[calc(100vh-4rem)] bg-gray-800 text-white flex flex-col p-4 z-40">
      <h2 className="text-md font-bold mb-8">Menu</h2>
      {role === "admin" ? (
        <>
          <Link to="/dashboard" className="mb-6 hover:underline text-sm block">
            🏠 Dashboard
          </Link>
          <Link to="/classes" className="mb-6 hover:underline text-sm block">
            📘 Classes
          </Link>
          <Link to="/exams" className="mb-6 hover:underline text-sm block">
            📝 Exams
          </Link>
          <Link to="/questions" className="mb-6 hover:underline text-sm block">
            ❓ Questions
          </Link>
          <Link to="/results" className="mb-6 hover:underline text-sm block">
            📊 Results
          </Link>
        </>
      ) : role === "student" ? (
        <>
          <Link to="/dashboard" className="mb-6 hover:underline text-sm block">
            🏠 Dashboard
          </Link>
          <Link
            to="/schedule-exam"
            className="mb-6 hover:underline text-sm block"
          >
            📅 Schedule Exam
          </Link>
          <Link
            to="/student-results"
            className="mb-6 hover:underline text-sm block"
          >
            🏆 My Results
          </Link>
        </>
      ) : null}
    </aside>
  );
}
