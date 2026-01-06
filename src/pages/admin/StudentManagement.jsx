import React, { useEffect, useState } from "react";
import { adminAPI } from "../../api";
import {
  AlertCircle,
  Plus,
  Trash2,
  BarChart3,
  Users,
  Search,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    rollNo: "",
    name: "",
    password: "",
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    setFiltered(
      students.filter(
        (s) =>
          s.name.toLowerCase().includes(search.toLowerCase()) ||
          s.rollNo.includes(search)
      )
    );
  }, [search, students]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getStudents();
      setStudents(res.data.students || []);
      setFiltered(res.data.students || []);
    } catch {
      setError("Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    if (!formData.rollNo || !formData.name || !formData.password) {
      return setError("All fields required");
    }

    try {
      setLoading(true);
      const res = await adminAPI.createStudent(
        formData.rollNo,
        formData.password,
        formData.name
      );
      setSuccess(
        `Student created. Password: ${res.data.student.plainPassword}`
      );
      setShowModal(false);
      setFormData({ rollNo: "", name: "", password: "" });
      fetchStudents();
      setTimeout(() => setSuccess(""), 4000);
    } catch {
      setError("Failed to create student");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this student?")) return;
    await adminAPI.deleteStudent(id);
    fetchStudents();
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* HEADER */}
      <div className="sticky top-0 z-10 bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Student Management
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage student accounts & performance
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 shadow"
          >
            <Plus size={18} /> Add Student
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* ALERTS */}
        {(error || success) && (
          <div
            className={`mb-6 p-4 rounded-lg flex gap-3 items-start ${
              error ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
            }`}
          >
            <AlertCircle size={20} />
            <span>{error || success}</span>
          </div>
        )}

        {/* STATS */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <StatCard
            label="Total Students"
            value={students.length}
            icon={<Users />}
          />
          <StatCard
            label="Exams Taken"
            value={students.reduce((s, x) => s + x.examsTaken, 0)}
          />
          <StatCard
            label="Avg Performance"
            value={
              students.length
                ? (
                    students.reduce(
                      (s, x) => s + parseFloat(x.averageScore || 0),
                      0
                    ) / students.filter((s) => s.averageScore).length
                  ).toFixed(1) + "%"
                : "-"
            }
          />
        </div>

        {/* SEARCH */}
        <div className="bg-white rounded-lg shadow p-4 mb-6 flex items-center gap-3">
          <Search size={18} className="text-gray-400" />
          <input
            placeholder="Search by name or roll number..."
            className="w-full outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-gray-500">
              Loading students...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              No students found
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <Th>Roll No</Th>
                  <Th>Name</Th>
                  <Th>Exams</Th>
                  <Th>Avg %</Th>
                  <Th>Created</Th>
                  <Th>Actions</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b hover:bg-blue-50 transition"
                  >
                    <Td className="font-semibold">{s.rollNo}</Td>
                    <Td>{s.name}</Td>
                    <Td>{s.examsTaken}</Td>
                    <Td>
                      {s.averageScore ? (
                        <span className="px-2 py-1 rounded bg-green-100 text-green-700 text-sm font-semibold">
                          {s.averageScore}%
                        </span>
                      ) : (
                        "-"
                      )}
                    </Td>
                    <Td className="text-sm text-gray-500">
                      {new Date(s.createdAt).toLocaleDateString()}
                    </Td>
                    <Td className="flex gap-3">
                      <Link
                        to={`/admin/students/${s.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <BarChart3 size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 size={18} />
                      </button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl p-6 relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <X />
            </button>

            <h2 className="text-xl font-bold mb-4">Add Student</h2>

            <form onSubmit={handleCreateStudent} className="space-y-4">
              <Input
                label="Roll No"
                value={formData.rollNo}
                onChange={(e) =>
                  setFormData({ ...formData, rollNo: e.target.value })
                }
              />
              <Input
                label="Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
              <Input
                label="Password"
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold">
                Create Student
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Helpers ---------- */

const StatCard = ({ label, value, icon }) => (
  <div className="bg-white rounded-xl shadow p-6 flex justify-between items-center">
    <div>
      <p className="text-gray-500 text-sm font-semibold">{label}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
    <div className="text-blue-100 text-4xl">{icon}</div>
  </div>
);

const Th = ({ children }) => (
  <th className="px-6 py-4 text-left text-gray-600 font-semibold">
    {children}
  </th>
);

const Td = ({ children, className = "" }) => (
  <td className={`px-6 py-4 text-gray-700 ${className}`}>{children}</td>
);

const Input = ({ label, ...props }) => (
  <div>
    <label className="text-sm font-semibold text-gray-600 mb-1 block">
      {label}
    </label>
    <input
      {...props}
      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
    />
  </div>
);
