import { Routes, Route, Navigate } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Classes from "./pages/Classes";
import Exams from "./pages/Exams";
import Questions from "./pages/Questions";
import Results from "./pages/Results";
import ScheduleExam from "./pages/ScheduleExam";
import Exampage from "./pages/Exampage";
import Layout from "./layout/Layout";
import CertificatePage from "./pages/CertificatePage";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Auth page (no layout) */}
      <Route path="/login" element={<AuthPage />} />
      {/* All other pages use Layout */}
      <Route element={<Layout />}>
        <Route
          path="/dashboard"
          element={user ? <Dashboard /> : <Navigate to="/login" />}
        />
        {/* Admin-only routes */}
        <Route
          path="/classes"
          element={
            user?.role === "admin" ? <Classes /> : <Navigate to="/dashboard" />
          }
        />
        <Route
          path="/exams"
          element={
            user?.role === "admin" ? <Exams /> : <Navigate to="/dashboard" />
          }
        />
        <Route
          path="/questions"
          element={
            user?.role === "admin" ? (
              <Questions />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />
        <Route
          path="/results"
          element={
            user?.role === "admin" ? <Results /> : <Navigate to="/dashboard" />
          }
        />
        {/* Student-only routes */}
        <Route path="/schedule-exam" element={<ScheduleExam />} />
        <Route path="/exam/:studentExamId/:examId" element={<Exampage />} />
        <Route path="/certificate" element={<CertificatePage />} />
        <Route
          path="/student-results"
          element={
            user?.role === "student" ? (
              <Results />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />
      </Route>
      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}
