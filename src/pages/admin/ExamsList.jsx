import React, { useState, useEffect } from "react";
import { examsAPI } from "../../api";
import {
  Eye,
  BarChart3,
  Loader,
  AlertCircle,
  Edit,
  Lock,
  PlusCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function ExamsList() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const res = await examsAPI.getAll();
      setExams(res.data.exams || []);
    } catch {
      setError("Failed to fetch exams");
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (examId) => {
    setProcessingId(examId);
    try {
      await examsAPI.publish(examId);
      fetchExams();
    } catch {
      setError("Failed to publish exam");
    } finally {
      setProcessingId(null);
    }
  };

  const handleClose = async (examId) => {
    if (!window.confirm("Are you sure you want to close this exam?")) return;

    setProcessingId(examId);
    try {
      await examsAPI.close(examId);
      fetchExams();
    } catch {
      setError("Failed to close exam");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Exams</h1>
            <p className="text-slate-600 mt-1">
              Create, publish and monitor exams
            </p>
          </div>

          <Link
            to="/admin/exams/create"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold shadow transition"
          >
            <PlusCircle size={18} />
            Create Exam
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex gap-3 bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader size={32} className="animate-spin text-indigo-500" />
          </div>
        ) : exams.length === 0 ? (
          /* Empty state */
          <div className="bg-white rounded-2xl shadow p-12 text-center">
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              No exams yet
            </h3>
            <p className="text-slate-600 mb-6">
              Create your first exam to get started
            </p>
            <Link
              to="/admin/exams/create"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold"
            >
              <PlusCircle size={18} />
              Create Exam
            </Link>
          </div>
        ) : (
          /* Exams list */
          <div className="space-y-4">
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="bg-white rounded-2xl shadow hover:shadow-lg transition border-l-4 border-indigo-500 p-6"
              >
                <div className="flex justify-between items-start gap-6">
                  {/* Left */}
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-800">
                      {exam.title}
                    </h3>
                    {exam.description && (
                      <p className="text-slate-600 text-sm mt-1">
                        {exam.description}
                      </p>
                    )}

                    {/* Meta pills */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      <StatusBadge status={exam.status} />
                      <Pill color="indigo">{exam.totalDuration} mins</Pill>
                      <Pill color="violet">
                        {exam.examQuestions.length} questions
                      </Pill>
                      <Pill color="emerald">
                        {exam._count.studentSubmissions} submissions
                      </Pill>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <IconBtn
                      to={`/admin/exams/${exam.id}`}
                      icon={Eye}
                      color="indigo"
                      title="View Exam"
                    />
                    <IconBtn
                      to={`/admin/exams/${exam.id}/edit`}
                      icon={Edit}
                      color="indigo"
                      title="Edit Exam"
                    />

                    {exam.status === "PUBLISHED" && (
                      <>
                        <IconBtn
                          to={`/admin/exams/${exam.id}/report`}
                          icon={BarChart3}
                          color="emerald"
                          title="View Report"
                        />
                        <button
                          onClick={() => handleClose(exam.id)}
                          disabled={processingId === exam.id}
                          className="p-3 rounded-xl text-rose-600 hover:bg-rose-100 disabled:bg-slate-100 disabled:text-slate-400 transition"
                          title="Close Exam"
                        >
                          {processingId === exam.id ? (
                            <Loader size={18} className="animate-spin" />
                          ) : (
                            <Lock size={18} />
                          )}
                        </button>
                      </>
                    )}

                    {exam.status === "DRAFT" && (
                      <button
                        onClick={() => handlePublish(exam.id)}
                        disabled={processingId === exam.id}
                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white rounded-xl font-semibold transition"
                      >
                        {processingId === exam.id ? (
                          <span className="flex items-center gap-2">
                            <Loader size={14} className="animate-spin" />
                            Publishing…
                          </span>
                        ) : (
                          "Publish"
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function StatusBadge({ status }) {
  const map = {
    DRAFT: "bg-amber-100 text-amber-700",
    PUBLISHED: "bg-emerald-100 text-emerald-700",
    CLOSED: "bg-slate-200 text-slate-700",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold ${map[status]}`}>
      {status}
    </span>
  );
}

function Pill({ children, color }) {
  const colors = {
    indigo: "bg-indigo-100 text-indigo-700",
    violet: "bg-violet-100 text-violet-700",
    emerald: "bg-emerald-100 text-emerald-700",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold ${colors[color]}`}
    >
      {children}
    </span>
  );
}

function IconBtn({ to, icon: Icon, color, title }) {
  const colors = {
    indigo: "text-indigo-600 hover:bg-indigo-100",
    emerald: "text-emerald-600 hover:bg-emerald-100",
  };

  return (
    <Link
      to={to}
      title={title}
      className={`p-3 rounded-xl transition ${colors[color]}`}
    >
      <Icon size={18} />
    </Link>
  );
}
