import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  EyeIcon,
  EyeSlashIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { PlusIcon, CheckIcon } from "@heroicons/react/24/solid";

export default function Dashboard() {
  const [website, setWebsite] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [list, setList] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const navigate = useNavigate();

  const addOrUpdatePassword = async () => {
    if (!website || !username || !password) return;

    if (editingId) {
      await fetch(`http://localhost:5000/passwords/${editingId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ website, username, password }),
      });
      setEditingId(null);
    } else {
      await fetch("http://localhost:5000/passwords", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ website, username, password }),
      });
    }

    setWebsite("");
    setUsername("");
    setPassword("");
    loadPasswords();
  };

  const loadPasswords = async () => {
    const res = await fetch("http://localhost:5000/passwords", {
      credentials: "include",
    });
    if (res.status === 401) {
      navigate("/");
      return;
    }
    setList(await res.json());
  };

  const togglePasswordVisibility = (index) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleEdit = (item) => {
    setWebsite(item.website);
    setUsername(item.username);
    setPassword(item.password);
    setEditingId(item._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this password?")) {
      await fetch(`http://localhost:5000/passwords/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      setList((prevList) => prevList.filter((item) => item._id !== id));
    }
  };

  const handleLogout = async () => {
    await fetch("http://localhost:5000/logout", {
      method: "POST",
      credentials: "include",
    });
    navigate("/");
  };

  useEffect(() => {
    loadPasswords();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-100 to-pink-200 p-8">
      {/* Top Bar */}
      <div className="flex justify-between items-center max-w-5xl mx-auto mb-6">
        <h1 className="text-3xl font-bold text-pink-700">Password Manager</h1>
        <button
          onClick={handleLogout}
          className="bg-pink-200 hover:bg-pink-300 text-pink-800 px-4 py-2 rounded-lg shadow-sm transition"
        >
          Logout
        </button>
      </div>

      {/* Input Section */}
      <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-md max-w-5xl mx-auto space-y-4">
        <input
          className="border border-pink-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400 w-full"
          placeholder="Website URL"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            className="border border-pink-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className="border border-pink-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-pink-400"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="absolute right-3 top-3 text-pink-500 hover:text-pink-600"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          </div>
          <button
            onClick={addOrUpdatePassword}
            className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-lg shadow-md flex items-center justify-center gap-2"
          >
            {editingId ? (
              <>
                <CheckIcon className="h-5 w-5" /> Update
              </>
            ) : (
              <>
                <PlusIcon className="h-5 w-5" /> Save
              </>
            )}
          </button>
        </div>
      </div>

      {/* Saved Passwords Table */}
      <div className="mt-8 max-w-5xl mx-auto bg-white/90 backdrop-blur-sm rounded-2xl shadow-md overflow-hidden">
        {list.length === 0 ? (
          <p className="text-center text-pink-600 py-6">
            No passwords saved yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-pink-300 text-pink-900">
                <tr>
                  <th className="py-3 px-4 border-b border-pink-400">Website</th>
                  <th className="py-3 px-4 border-b border-pink-400">Username</th>
                  <th className="py-3 px-4 border-b border-pink-400">Password</th>
                  <th className="py-3 px-4 border-b border-pink-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((item, i) => (
                  <tr
                    key={i}
                    className={`transition-colors duration-150 ${
                      i % 2 === 0 ? "bg-pink-50" : "bg-white"
                    } hover:bg-pink-100`}
                  >
                    {/* ✅ WEBSITE NAME AS CLICKABLE LINK */}
                    <td className="py-3 px-4 border-b border-pink-100">
                      <a
                        href={
                          item.website.startsWith("http")
                            ? item.website
                            : `https://${item.website}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pink-600 hover:text-pink-800 underline"
                      >
                        {item.website}
                      </a>
                    </td>

                    <td className="py-3 px-4 border-b border-pink-100">
                      {item.username}
                    </td>

                    <td className="py-3 px-4 border-b border-pink-100">
                      <div className="flex items-center gap-2">
                        <span className="font-mono">
                          {visiblePasswords[i] ? item.password : "••••••••"}
                        </span>
                        <button
                          className="text-pink-500 hover:text-pink-600 flex items-center justify-center"
                          onClick={() => togglePasswordVisibility(i)}
                        >
                          {visiblePasswords[i] ? (
                            <EyeSlashIcon className="h-5 w-5" />
                          ) : (
                            <EyeIcon className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-4 border-b border-pink-100 flex gap-3">
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-pink-500 hover:text-pink-700"
                      >
                        <PencilSquareIcon className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
