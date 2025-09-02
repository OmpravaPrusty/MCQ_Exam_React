import { useEffect, useState } from "react";
import axios from "axios";

type ClassType = {
  id: number;
  name: string;
};

export default function Classes() {
  const [classes, setClasses] = useState<ClassType[]>([]);
  const [newClass, setNewClass] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [showExistsModal, setShowExistsModal] = useState(false);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    const res = await axios.get("http://127.0.0.1:8000/classes/");
    setClasses(res.data);
  };

  const createClasses = async () => {
    if (!newClass.trim()) return;
    // Check if class already exists (case-insensitive)
    if (
      classes.some(
        (cls) => cls.name.toLowerCase() === newClass.trim().toLowerCase()
      )
    ) {
      setShowExistsModal(true);
      return;
    }
    await axios.post("http://127.0.0.1:8000/classes/", {
      name: newClass,
    });
    setNewClass("");
    fetchClasses();
  };
  const updateClass = async () => {
    if (!editId || !editName.trim()) return;
    await axios.put(`http://127.0.0.1:8000/classes/${editId}`, {
      name: editName,
    });
    setEditId(null);
    setEditName("");
    fetchClasses(); // ✅ refresh list after update
  };
  const deleteClass = async (id: number) => {
    await axios.delete(`http://127.0.0.1:8000/classes/${id}`);
    fetchClasses();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-50 z-10">
      {/* Modal for duplicate class */}
      {showExistsModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-30">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-xs w-full flex flex-col items-center">
            <span className="text-red-600 text-2xl mb-2">&#9888;</span>
            <p className="text-center text-gray-800 mb-4 font-semibold">
              Class Exists.
              <br />
              Try Inserting Another Class
            </p>
            <button
              className="mt-2 px-4 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
              onClick={() => setShowExistsModal(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-4">
        <h2 className="text-3xl font-bold mb-8 text-center text-blue-700">
          Classes
        </h2>
        {/* Create New Class */}
        <div className="flex mb-8 gap-3 justify-center">
          <input
            type="text"
            placeholder="New class name"
            value={newClass}
            onChange={(e) => setNewClass(e.target.value)}
            className="border border-gray-300 p-2 rounded-lg flex-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={createClasses}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold shadow text-sm"
          >
            Add
          </button>
        </div>

        {/* Classes Table with vertical scroll */}
        <div className="overflow-x-auto rounded-lg shadow max-h-64 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-blue-100 text-blue-800">
                <th className="px-4 py-3 font-semibold">ID</th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((cls) => (
                <tr
                  key={cls.id}
                  className="border-b hover:bg-blue-50 transition"
                >
                  <td className="px-4 py-2">{cls.id}</td>
                  <td className="px-4 py-2">
                    {editId === cls.id ? (
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="border border-gray-300 p-1 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    ) : (
                      cls.name
                    )}
                  </td>
                  <td className="px-4 py-2 flex gap-2 justify-center">
                    {editId === cls.id ? (
                      <button
                        onClick={updateClass}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-1 rounded-lg font-medium shadow text-sm"
                      >
                        Save
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setEditId(cls.id);
                          setEditName(cls.name);
                        }}
                        className="bg-yellow-400 hover:bg-yellow-500 text-white px-4 py-1 rounded-lg font-medium shadow text-sm"
                      >
                        Edit
                      </button>
                    )}
                    <button
                      onClick={() => deleteClass(cls.id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded-lg font-medium shadow text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {classes.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="text-center py-6 text-gray-400 text-lg"
                  >
                    No classes found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
