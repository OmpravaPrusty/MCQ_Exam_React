import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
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

type QuestionType = {
  id: number;
  exam_id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
};

interface StudentExam {
  id: number; // student_exam id
  status: string; // pending, in_progress, completed
  exam: Exam;
}

const Exampage: React.FC = () => {
  const { studentExamId, examId } = useParams<{
    studentExamId: string;
    examId: string;
  }>();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [exam, setExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState<number>(0); // in seconds
  const [loading, setLoading] = useState(true);

  // Fetch exam details and questions
  useEffect(() => {
    const startExam = async () => {
      if (!studentExamId || !examId) return;

      try {
        // 1️⃣ Get student exam
        const studentRes = await axios.get<StudentExam>(
          `http://127.0.0.1:8000/studentexam/${studentExamId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setExam(studentRes.data.exam);

        // 2️⃣ Mark as in_progress
        await axios.patch(
          `http://127.0.0.1:8000/studentexam/${studentExamId}`,
          { status: "in_progress" },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        // 3️⃣ Set timer
        setTimeLeft(studentRes.data.exam.duration * 60);

        // 4️⃣ Fetch questions
        const questionsRes = await axios.get<QuestionType[]>(
          `http://127.0.0.1:8000/exams/${examId}/questions`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setQuestions(questionsRes.data || []);
      } catch (err) {
        console.error("Error starting exam:", err);
      } finally {
        setLoading(false);
      }
    };

    startExam();
  }, [studentExamId, examId, token]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(); // auto-submit when time ends
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line
  }, [timeLeft]);

  const handleAnswerChange = (questionId: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    try {
      if (!exam) return;

      // Submit answers
      await axios.post(
        `http://127.0.0.1:8000/exam/${examId}/submit`,
        {
          studentExamId: Number(studentExamId),
          answers,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Mark as completed
      await axios.patch(
        `http://127.0.0.1:8000/studentexam/${studentExamId}`,
        { status: "completed" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Exam submitted successfully!");
      navigate("/schedule-exam");
    } catch (err) {
      console.error("Error submitting exam:", err);
    }
  };

  if (loading || !exam) return <p>Loading exam...</p>;

  // Format timer mm:ss
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">{exam.title}</h1>
      <p>{exam.description}</p>
      <p className="font-semibold my-2">
        Time Left: {minutes.toString().padStart(2, "0")}:
        {seconds.toString().padStart(2, "0")}
      </p>

      <div className="mt-4">
        {questions.length === 0 ? (
          <p>No questions available for this exam.</p>
        ) : (
          questions.map((q) => (
            <div key={q.id} className="mb-4 p-2 border rounded">
              <p className="font-medium">{q.question_text}</p>
              {["A", "B", "C", "D"].map((key) => {
                const opt = q[
                  `option_${key.toLowerCase()}` as keyof QuestionType
                ] as string;
                return (
                  <label key={key} className="block ml-2">
                    <input
                      type="radio"
                      name={`question-${q.id}`}
                      value={key}
                      checked={answers[q.id] === key}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      className="mr-2"
                    />
                    {opt}
                  </label>
                );
              })}
            </div>
          ))
        )}
      </div>

      <button
        className="bg-green-600 text-white px-4 py-2 rounded mt-4"
        onClick={handleSubmit}
      >
        Submit Exam
      </button>
    </div>
  );
};

export default Exampage;
