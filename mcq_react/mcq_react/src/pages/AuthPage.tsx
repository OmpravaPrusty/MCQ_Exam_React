import { useState, useEffect, FormEvent } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullname, setFullname] = useState("");
  const [gmail, setGmail] = useState("");
  const [role, setRole] = useState<"admin" | "student" | "">("");
  const [classId, setClassId] = useState<number | "">("");
  const [classes, setClasses] = useState<{ id: number; name: string }[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Reset all form fields
  const resetForm = () => {
    setUsername("");
    setPassword("");
    setFullname("");
    setGmail("");
    setRole("");
    setClassId("");
    setMessage("");
    setError("");
  };

  // Fetch classes for dropdown
  useEffect(() => {
    if (isRegister) {
      axios
        .get("http://127.0.0.1:8000/classes/")
        .then((res) => {
          if (Array.isArray(res.data)) {
            setClasses(res.data);
          } else {
            setClasses([]);
          }
        })
        .catch(() => setClasses([]));
    }
  }, [isRegister]);

  // Reset form on page load and when switching between login/register
  useEffect(() => {
    resetForm();
  }, [isRegister]);

  // 🔹 Handle Login

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      // Allow login with username or gmail
      const res = await axios.post("http://127.0.0.1:8000/auth/login", {
        identifier: username, // can be username or gmail
        password,
      });
      const { token, role, id } = res.data;
      login({ id, username: res.data.username, role }, token);
    } catch (err: any) {
      setError("Invalid username/gmail or password");
    }
  };

  // 🔹 Handle Register

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!role) {
      setError("Please select a role.");
      return;
    }
    if (!fullname) {
      setError("Please enter your full name.");
      return;
    }
    if (!gmail) {
      setError("Please enter your Gmail address.");
      return;
    }
    if (role === "student" && !classId) {
      setError("Please select a class.");
      return;
    }
    try {
      await axios.post("http://127.0.0.1:8000/auth/register", {
        username,
        password,
        fullname,
        gmail,
        role,
        class_id: role === "student" ? classId : undefined,
      });
      setMessage("✅ User registered successfully! Please login.");
      setIsRegister(false);
    } catch (err: any) {
      setError("Registration failed. Username or Gmail might already exist.");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {isRegister ? "Register" : "Login"}
        </h2>

        {/* ✅ Messages */}
        {message && <p className="text-green-500 text-sm mb-4">{message}</p>}
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        {/* 🔹 Login Form */}
        {!isRegister ? (
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Username or Gmail"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-2 border rounded mb-4"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border rounded mb-4"
              required
            />
            <button
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded"
            >
              Login
            </button>
            <p className="text-sm text-center mt-4">
              New user?{" "}
              <span
                className="text-blue-600 cursor-pointer"
                onClick={() => setIsRegister(true)}
              >
                Register here
              </span>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Full Name"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              className="w-full p-2 border rounded mb-4"
              required
            />
            <input
              type="email"
              placeholder="Gmail"
              value={gmail}
              onChange={(e) => setGmail(e.target.value)}
              className="w-full p-2 border rounded mb-4"
              required
            />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-2 border rounded mb-4"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border rounded mb-4"
              required
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "admin" | "student")}
              className="w-full p-2 border rounded mb-4"
              required
            >
              <option value="" disabled>
                -Select Role-
              </option>
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
            {role === "student" && (
              <select
                value={classId}
                onChange={(e) => setClassId(Number(e.target.value))}
                className="w-full p-2 border rounded mb-4"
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
            )}
            <button
              type="submit"
              className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded"
            >
              Register
            </button>
            <p className="text-sm text-center mt-4">
              Already have an account?{" "}
              <span
                className="text-blue-600 cursor-pointer"
                onClick={() => setIsRegister(false)}
              >
                Login here
              </span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
