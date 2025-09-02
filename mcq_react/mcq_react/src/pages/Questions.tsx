import { useEffect, useState } from "react";
import axios from "axios";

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

export default function Questions() {
  const [questions, setQuestions] = useState<QuestionType[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<Partial<QuestionType>>(
    {}
  );
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [exams, setExams] = useState<{ id: number; title: string }[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchQuestions();
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/exams/");
      setExams(res.data);
    } catch (err) {
      console.error("Error fetching exams:", err);
    }
  };

  const fetchQuestions = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/questions/");
      setQuestions(res.data);
    } catch (err) {
      console.error("Error fetching questions:", err);
    }
  };

  const handleSave = async () => {
    if (
      !currentQuestion.exam_id ||
      !currentQuestion.question_text ||
      !currentQuestion.option_a ||
      !currentQuestion.option_b ||
      !currentQuestion.option_c ||
      !currentQuestion.option_d ||
      !currentQuestion.correct_answer
    ) {
      alert("Please fill all fields.");
      return;
    }

    const payload = {
      ...currentQuestion,
      exam_id: Number(currentQuestion.exam_id),
    };

    try {
      if (isEditing && currentQuestion.id) {
        await axios.put(
          `http://127.0.0.1:8000/questions/${currentQuestion.id}`,
          payload
        );
      } else {
        await axios.post("http://127.0.0.1:8000/questions/", payload);
      }

      setShowModal(false);
      setCurrentQuestion({});
      setIsEditing(false);
      fetchQuestions();
    } catch (err) {
      console.error("Error saving question:", err);
      alert("Failed to save question. Check console for details.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/questions/${id}`);
      fetchQuestions();
    } catch (err) {
      console.error("Error deleting question:", err);
      alert("Failed to delete question. Check console for details.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 py-10 px-2 md:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Card Container */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8 border border-blue-100">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <h2 className="text-xl font-extrabold text-blue-800 tracking-tight">
              Questions
            </h2>
            <button
              onClick={() => {
                setIsEditing(false);
                setCurrentQuestion({});
                setShowModal(true);
              }}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-2 rounded-lg shadow font-semibold transition"
            >
              + Create Question
            </button>
          </div>

          {/* Dropdown to select exam by title */}
          <div className="mb-6 flex flex-col md:flex-row md:items-center gap-4">
            <div className="w-full md:w-1/2">
              <label className="block mb-1 font-medium text-gray-700">
                Select Exam
              </label>
              <select
                className="border border-blue-200 p-2 rounded-lg w-full focus:ring-2 focus:ring-blue-400"
                value={selectedExamId ?? ""}
                onChange={(e) => {
                  const id = e.target.value ? Number(e.target.value) : null;
                  setSelectedExamId(id);
                  setSearch("");
                }}
              >
                <option value="">- Select Exam -</option>
                {exams.map((exam) => (
                  <option key={exam.id} value={exam.id}>
                    {exam.title}
                  </option>
                ))}
              </select>
            </div>
            {selectedExamId && (
              <div className="w-full md:w-1/2">
                <label className="block mb-1 font-medium text-gray-700">
                  Search Question
                </label>
                <input
                  type="text"
                  className="border border-blue-200 p-2 rounded-lg w-full focus:ring-2 focus:ring-blue-400"
                  placeholder="Type to search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Show questions for selected exam in table format, nothing by default */}
          {selectedExamId ? (
            <div className="mb-8 bg-white rounded-xl shadow-lg overflow-x-auto border border-blue-100">
              <h3 className="font-bold text-md mb-4 px-4 pt-4 text-blue-700">
                Questions for Exam
              </h3>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-blue-200 text-blue-900 sticky top-0 z-10">
                    <th className="p-3 border-b font-semibold">ID</th>
                    <th className="p-3 border-b font-semibold">Question</th>
                    <th className="p-3 border-b font-semibold">A</th>
                    <th className="p-3 border-b font-semibold">B</th>
                    <th className="p-3 border-b font-semibold">C</th>
                    <th className="p-3 border-b font-semibold">D</th>
                    <th className="p-3 border-b font-semibold">Correct</th>
                    <th className="p-3 border-b font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.filter(
                    (q) =>
                      q.exam_id === selectedExamId &&
                      (q.question_text
                        .toLowerCase()
                        .includes(search.toLowerCase()) ||
                        q.option_a
                          .toLowerCase()
                          .includes(search.toLowerCase()) ||
                        q.option_b
                          .toLowerCase()
                          .includes(search.toLowerCase()) ||
                        q.option_c
                          .toLowerCase()
                          .includes(search.toLowerCase()) ||
                        q.option_d
                          .toLowerCase()
                          .includes(search.toLowerCase()) ||
                        q.correct_answer
                          .toLowerCase()
                          .includes(search.toLowerCase()))
                  ).length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="text-center text-gray-400 py-6"
                      >
                        No questions for this exam.
                      </td>
                    </tr>
                  ) : (
                    questions
                      .filter(
                        (q) =>
                          q.exam_id === selectedExamId &&
                          (q.question_text
                            .toLowerCase()
                            .includes(search.toLowerCase()) ||
                            q.option_a
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            q.option_b
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            q.option_c
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            q.option_d
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            q.correct_answer
                              .toLowerCase()
                              .includes(search.toLowerCase()))
                      )
                      .map((q, idx) => (
                        <tr
                          key={q.id}
                          className={`transition ${
                            idx % 2 === 0 ? "bg-blue-50" : "bg-white"
                          } hover:bg-blue-100`}
                        >
                          <td className="p-3 border-b">{q.id}</td>
                          <td
                            className="p-3 border-b max-w-xs truncate"
                            title={q.question_text}
                          >
                            {q.question_text}
                          </td>
                          <td className="p-3 border-b">{q.option_a}</td>
                          <td className="p-3 border-b">{q.option_b}</td>
                          <td className="p-3 border-b">{q.option_c}</td>
                          <td className="p-3 border-b">{q.option_d}</td>
                          <td className="p-3 border-b font-bold text-blue-700">
                            {q.correct_answer}
                          </td>
                          <td className="p-3 border-b space-x-2">
                            <button
                              onClick={() => {
                                setCurrentQuestion(q);
                                setIsEditing(true);
                                setShowModal(true);
                              }}
                              className="bg-yellow-900 hover:bg-yellow-700 text-white px-3 py-1 rounded shadow "
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(q.id)}
                              className="bg-red-700 hover:bg-red-500 text-white px-3 py-1 rounded shadow"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>

        {/* Modal for Create/Edit Question */}
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl border border-blue-200 relative animate-fadeIn">
              <button
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 text-2xl font-bold"
                onClick={() => setShowModal(false)}
                aria-label="Close"
              >
                &times;
              </button>
              <h3 className="text-2xl font-bold mb-6 text-blue-700">
                {isEditing ? "Edit Question" : "Create New Question"}
              </h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block mb-1 font-medium text-gray-700">
                    Exam
                  </label>
                  <select
                    className="border border-blue-200 p-2 rounded-lg w-full"
                    value={currentQuestion.exam_id || selectedExamId || ""}
                    onChange={(e) =>
                      setCurrentQuestion({
                        ...currentQuestion,
                        exam_id: Number(e.target.value),
                      })
                    }
                  >
                    <option value="">- Select Exam -</option>
                    {exams.map((exam) => (
                      <option key={exam.id} value={exam.id}>
                        {exam.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-1 font-medium text-gray-700">
                    Question Text
                  </label>
                  <textarea
                    placeholder="Question Text"
                    value={currentQuestion.question_text || ""}
                    onChange={(e) =>
                      setCurrentQuestion({
                        ...currentQuestion,
                        question_text: e.target.value,
                      })
                    }
                    className="border border-blue-200 p-2 rounded-lg w-full min-h-[60px]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Option A
                    </label>
                    <input
                      type="text"
                      placeholder="Option A"
                      value={currentQuestion.option_a || ""}
                      onChange={(e) =>
                        setCurrentQuestion({
                          ...currentQuestion,
                          option_a: e.target.value,
                        })
                      }
                      className="border border-blue-200 p-2 rounded-lg w-full"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Option B
                    </label>
                    <input
                      type="text"
                      placeholder="Option B"
                      value={currentQuestion.option_b || ""}
                      onChange={(e) =>
                        setCurrentQuestion({
                          ...currentQuestion,
                          option_b: e.target.value,
                        })
                      }
                      className="border border-blue-200 p-2 rounded-lg w-full"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Option C
                    </label>
                    <input
                      type="text"
                      placeholder="Option C"
                      value={currentQuestion.option_c || ""}
                      onChange={(e) =>
                        setCurrentQuestion({
                          ...currentQuestion,
                          option_c: e.target.value,
                        })
                      }
                      className="border border-blue-200 p-2 rounded-lg w-full"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Option D
                    </label>
                    <input
                      type="text"
                      placeholder="Option D"
                      value={currentQuestion.option_d || ""}
                      onChange={(e) =>
                        setCurrentQuestion({
                          ...currentQuestion,
                          option_d: e.target.value,
                        })
                      }
                      className="border border-blue-200 p-2 rounded-lg w-full"
                    />
                  </div>
                </div>
                <div>
                  <label className="block mb-1 font-medium text-gray-700">
                    Correct Option (A/B/C/D)
                  </label>
                  <input
                    type="text"
                    placeholder="Correct Option (A/B/C/D)"
                    value={currentQuestion.correct_answer || ""}
                    onChange={(e) =>
                      setCurrentQuestion({
                        ...currentQuestion,
                        correct_answer: e.target.value.toUpperCase(),
                      })
                    }
                    className="border border-blue-200 p-2 rounded-lg w-full"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-8">
                <button
                  onClick={() => setShowModal(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-5 py-2 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-2 rounded-lg font-semibold shadow"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
