import React, { useEffect, useState } from "react";
import axios from "axios";

interface Exam {
  id: number;
  title: string;
  description: string;
  class_id: string;
  start_time: string;
  end_time: string;
}

type ClassType = { id: number; name: string };

const ExamPage: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    class_id: "",
    start_time: "",
    end_time: "",
  });

  // Class dropdown state
  const [classes, setClasses] = useState<ClassType[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>("");

  // Fetch exams
  const fetchExams = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/exams/");
      setExams(res.data);
    } catch (err: any) {
      setError("Failed to load exams");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
    // Fetch classes for dropdown
    axios
      .get("http://127.0.0.1:8000/classes/")
      .then((res) => setClasses(res.data));
  }, []);

  // Handle form change
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle Create/Update Exam
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Calculate duration in minutes from start_time and end_time
      const start = new Date(formData.start_time);
      const end = new Date(formData.end_time);
      const duration = Math.round((end.getTime() - start.getTime()) / 60000);
      const payload = {
        ...formData,
        class_id: Number(formData.class_id),
        duration: duration > 0 ? duration : 0,
      };
      if (isEditing && selectedExamId) {
        await axios.put(
          `http://127.0.0.1:8000/exams/${selectedExamId}`,
          payload
        );
      } else {
        await axios.post("http://127.0.0.1:8000/exams/", payload);
      }
      setShowForm(false);
      setIsEditing(false);
      setSelectedExamId(null);
      setFormData({
        title: "",
        description: "",
        class_id: "",
        start_time: "",
        end_time: "",
      });
      fetchExams();
    } catch (err) {
      console.error("Error saving exam:", err);
    }
  };

  // Handle Edit
  const handleEdit = (exam: Exam) => {
    setFormData({
      title: exam.title,
      description: exam.description,
      class_id: String(exam.class_id),
      start_time: exam.start_time,
      end_time: exam.end_time,
    });
    setSelectedExamId(exam.id);
    setIsEditing(true);
    setShowForm(true);
  };

  // Handle Delete
  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this exam?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/exams/${id}`);
      setExams(exams.filter((exam) => exam.id !== id));
    } catch (err) {
      console.error("Error deleting exam:", err);
    }
  };

  if (loading) return <p>Loading exams...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="p-4 md:p-8 bg-gradient-to-br from-blue-50 to-white min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <h1 className="text-3xl font-extrabold text-blue-700 tracking-tight flex items-center gap-2">
            <span role="img" aria-label="book">
              📚
            </span>{" "}
            Exams{" "}
            <span className="text-base font-medium text-gray-500">(Admin)</span>
          </h1>
          <div className="flex gap-4 items-center">
            <select
              className="border border-blue-300 p-2 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400 min-w-[180px] bg-white"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
            >
              <option value="" disabled>
                -Select Class-
              </option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                setShowForm(true);
                setIsEditing(false);
                setFormData({
                  title: "",
                  description: "",
                  class_id: selectedClassId,
                  start_time: "",
                  end_time: "",
                });
              }}
              className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-5 py-2 rounded-lg shadow hover:from-blue-600 hover:to-blue-800 font-semibold transition disabled:opacity-50"
              disabled={!selectedClassId}
            >
              ➕ Create Exam
            </button>
          </div>
        </div>

        {/* Exam List: Only show if class is selected */}
        {selectedClassId ? (
          <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-100 text-blue-800">
                  <th className="p-3 border-b font-semibold">Title</th>
                  <th className="p-3 border-b font-semibold">Description</th>
                  <th className="p-3 border-b font-semibold">Class</th>
                  <th className="p-3 border-b font-semibold">Start</th>
                  <th className="p-3 border-b font-semibold">End</th>
                  <th className="p-3 border-b font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {exams
                  .filter((exam) => String(exam.class_id) === selectedClassId)
                  .map((exam) => (
                    <tr key={exam.id} className="hover:bg-blue-50 transition">
                      <td className="p-3 border-b">{exam.title}</td>
                      <td className="p-3 border-b">{exam.description}</td>
                      <td className="p-3 border-b">
                        {classes.find(
                          (cls) => String(cls.id) === String(exam.class_id)
                        )?.name || exam.class_id}
                      </td>
                      <td className="p-3 border-b">
                        {new Date(exam.start_time).toLocaleString()}
                      </td>
                      <td className="p-3 border-b">
                        {new Date(exam.end_time).toLocaleString()}
                      </td>
                      <td className="p-3 border-b space-x-2">
                        <button
                          onClick={() => handleEdit(exam)}
                          className="px-3 py-1 bg-yellow-400 text-yellow-900 rounded hover:bg-yellow-500 font-medium shadow-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(exam.id)}
                          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 font-medium shadow-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                {exams.filter(
                  (exam) => String(exam.class_id) === selectedClassId
                ).length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center text-gray-400 py-8 text-lg"
                    >
                      No exams for this class.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-16 text-xl font-medium">
            Please select a class to view exams.
          </div>
        )}

        {/* Create/Edit Exam Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md relative animate-fadeIn">
              <button
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 text-2xl font-bold"
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                ×
              </button>
              <h2 className="text-2xl font-bold mb-6 text-blue-700 text-center">
                {isEditing ? "Edit Exam" : "Create Exam"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Exam Title"
                  className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                  required
                />
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Description"
                  className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none resize-none min-h-[80px]"
                  required
                />
                <select
                  name="class_id"
                  value={formData.class_id}
                  onChange={handleChange}
                  className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none bg-white"
                  required
                >
                  <option value="" disabled>
                    -Select Class-
                  </option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm text-gray-500 mb-1">
                      Start Time
                    </label>
                    <input
                      type="datetime-local"
                      name="start_time"
                      value={formData.start_time}
                      onChange={handleChange}
                      className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                      required
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm text-gray-500 mb-1">
                      End Time
                    </label>
                    <input
                      type="datetime-local"
                      name="end_time"
                      value={formData.end_time}
                      onChange={handleChange}
                      className="w-full border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-between mt-6">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold shadow"
                  >
                    {isEditing ? "Update" : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamPage;
