import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

interface ResultStudent {
  id: number;
  username: string;
  fullname: string;
  gmail: string;
}

interface Result {
  id: number;
  student_id: number;
  exam_id: number;
  score: number;
  total: number;
  student: ResultStudent; // <-- nested student
}
interface Exam {
  id: number;
  title: string;
}

const MyResults: React.FC = () => {
  const { user, token } = useAuth();
  const [results, setResults] = useState<Result[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !token) {
      setError("You must be logged in to view results.");
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      try {
        const resultsUrl =
          user?.role === "admin"
            ? "http://127.0.0.1:8000/results/"
            : "http://127.0.0.1:8000/results/my";

        const [resultsRes, examsRes] = await Promise.all([
          axios.get(resultsUrl, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://127.0.0.1:8000/exams/", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        setResults(Array.isArray(resultsRes.data) ? resultsRes.data : []);
        setExams(Array.isArray(examsRes.data) ? examsRes.data : []);
        setError("");
      } catch (err: any) {
        if (err.response && err.response.status === 401) {
          setError("Unauthorized. Please log in again.");
        } else if (err.response && err.response.status === 403) {
          setError("Forbidden. You do not have access to these results.");
        } else {
          setError("Error fetching results or exams.");
        }
        setResults([]);
        setExams([]);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [token, user?.role]);

  // Download handler: opens /rcertificate in a new tab with state
  const handleDownloadCertificate = (
    result: Result,
    exam: Exam | undefined
  ) => {
    const certData = {
      username: result.student?.username,
      fullname: result.student?.fullname,
      gmail: result.student?.gmail,
      subject: exam?.title || "",
      score: result.score,
      total: result.total,
    };
    const certWindow = window.open("/certificate", "_blank");
    if (certWindow) {
      localStorage.setItem("certificateData", JSON.stringify(certData));
      certWindow.focus();
    }
  };

  if (loading) return <p>Loading results...</p>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!Array.isArray(results) || results.length === 0)
    return <div>No results found.</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">🔥 Results 🔥</h1>
      <div className="space-y-4">
        {results.map((r: Result) => {
          const exam = exams.find((e: Exam) => e.id === r.exam_id);
          return (
            <div
              key={r.id}
              className="p-4 bg-white shadow rounded-lg border border-gray-200"
            >
              <p className="text-lg font-semibold">
                Exam: {exam ? exam.title : r.exam_id}
              </p>
              <p className="text-gray-700">
                Username:{" "}
                <span className="font-bold">
                  {r.student?.username || user?.username}
                </span>
              </p>
              <p className="text-gray-700">
                Score: <span className="font-bold">{r.score}</span> / {r.total}
              </p>
              <button
                className="bg-green-600 text-white px-3 py-1 rounded mt-2"
                onClick={() => handleDownloadCertificate(r, exam)}
              >
                Download Certificate
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyResults;
