import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

interface Exam {
  id: number;
  title: string;
  description: string;
  duration: number; // in minutes
  start_time: string;
  end_time: string;
}

interface StudentExam {
  id: number; // student_exam id
  status: string; // pending, in_progress, completed
  exam: Exam;
}

const ScheduleExam: React.FC = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [scheduledExams, setScheduledExams] = useState<StudentExam[]>([]);
  const [loading, setLoading] = useState(true);

  const studentId = user?.id;

  useEffect(() => {
    const fetchExams = async () => {
      if (!studentId) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get<StudentExam[]>(
          "http://127.0.0.1:8000/studentexam/all",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setScheduledExams(res.data);
      } catch (err) {
        console.error("Error fetching scheduled exams", err);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, [studentId, token]);

  const startExam = async (studentExamId: number, examId: number) => {
    try {
      await axios.patch(
        `http://127.0.0.1:8000/studentexam/${studentExamId}`,
        { status: "in_progress" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate(`/exam/${studentExamId}/${examId}`);
    } catch (err) {
      console.error("Failed to start exam", err);
      alert("Could not start exam. Try again.");
    }
  };

  if (loading) return <p>Loading scheduled exams...</p>;
  if (!studentId)
    return (
      <p className="text-red-500">
        You must be logged in as a student to view scheduled exams.
      </p>
    );

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Scheduled Exams</h1>
      {scheduledExams.length === 0 ? (
        <p>No scheduled exams found.</p>
      ) : (
        scheduledExams.map((se) => (
          <div
            key={se.id}
            className="bg-white p-4 rounded shadow mb-3 flex justify-between items-center"
          >
            <div>
              <h2 className="text-lg font-semibold">{se.exam.title}</h2>
              <p>{se.exam.description}</p>
              <p className="mt-1">
                Status:{" "}
                <span
                  className={`font-bold ${
                    se.status === "pending"
                      ? "text-blue-600"
                      : se.status === "in_progress"
                      ? "text-yellow-600"
                      : "text-green-600"
                  }`}
                >
                  {se.status.replace("_", " ")}
                </span>
              </p>
            </div>
            <button
              className={`px-4 py-2 rounded text-white  ${
                se.status === "completed"
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
              onClick={() =>
                se.status !== "completed" && startExam(se.id, se.exam.id)
              }
              disabled={se.status === "completed"}
            >
              {se.status === "completed" ? "Exam Completed" : "Start Exam"}
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default ScheduleExam;
