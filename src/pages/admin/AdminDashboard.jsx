import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, BookOpen, BarChart3, Plus, Activity } from "lucide-react";
import { examsAPI, adminAPI } from "../../api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeExams: 0,
    totalExams: 0,
    averageScore: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [examsRes, studentsRes] = await Promise.all([
        examsAPI.getAll(),
        adminAPI.getStudents(),
      ]);

      const exams = examsRes.data.exams || [];
      const students = studentsRes.data.students || [];

      const activeExams = exams.filter((e) => e.status === "PUBLISHED").length;

      const averageScore =
        students.length > 0
          ? (
              students.reduce((sum, s) => sum + (s.averageScore || 0), 0) /
              students.length
            ).toFixed(1)
          : 0;

      setStats({
        totalStudents: students.length,
        activeExams,
        totalExams: exams.length,
        averageScore,
      });
    } catch (err) {
      console.error("Failed to fetch stats", err);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, label, value, accent, onClick }) => (
    <div
      onClick={onClick}
      className="group cursor-pointer rounded-xl border border-gray-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-lg ${accent}`}
        >
          <Icon size={22} className="text-white" />
        </div>
      </div>
    </div>
  );

  const ActionButton = ({ icon: Icon, label, onClick, color = "indigo" }) => {
    const colors = {
      indigo: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100",
      emerald: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
      violet: "bg-violet-50 text-violet-700 hover:bg-violet-100",
      amber: "bg-amber-50 text-amber-700 hover:bg-amber-100",
    };

    return (
      <button
        onClick={onClick}
        className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${colors[color]}`}
      >
        <Icon size={18} />
        {label}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-semibold text-gray-900">
            Admin Dashboard
          </h2>
          <p className="mt-1 text-gray-500">
            Overview of exams, students, and performance
          </p>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="py-10 text-center text-sm text-gray-500">
            Loading dashboard data...
          </div>
        ) : (
          <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={Users}
              label="Students"
              value={stats.totalStudents}
              accent="bg-indigo-600"
              onClick={() => navigate("/admin/students")}
            />
            <StatCard
              icon={Activity}
              label="Active Exams"
              value={stats.activeExams}
              accent="bg-emerald-600"
              onClick={() => navigate("/admin/exams")}
            />
            <StatCard
              icon={BookOpen}
              label="Total Exams"
              value={stats.totalExams}
              accent="bg-violet-600"
              onClick={() => navigate("/admin/exams")}
            />
            <StatCard
              icon={BarChart3}
              label="Avg Score"
              value={`${stats.averageScore}%`}
              accent="bg-amber-600"
            />
          </div>
        )}

        {/* Bottom section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Quick Actions */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              Quick Actions
            </h3>
            <div className="space-y-2">
              <ActionButton
                icon={BookOpen}
                label="Manage Exams"
                onClick={() => navigate("/admin/exams")}
              />
              <ActionButton
                icon={Users}
                label="Manage Students"
                onClick={() => navigate("/admin/students")}
                color="emerald"
              />
              <ActionButton
                icon={Plus}
                label="Create Exam"
                onClick={() => navigate("/admin/exams/create")}
                color="violet"
              />
              <ActionButton
                icon={Plus}
                label="Create Question"
                onClick={() => navigate("/admin/questions/create")}
                color="amber"
              />
            </div>
          </div>

          {/* Guide */}
          <div className="lg:col-span-2 rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">
              Getting Started
            </h3>

            <div className="space-y-4 text-sm text-gray-600">
              {[
                "Add students to your class",
                "Create a question bank",
                "Assemble exams and schedules",
                "Publish exams & track results",
              ].map((text, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold">
                    {i + 1}
                  </div>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
