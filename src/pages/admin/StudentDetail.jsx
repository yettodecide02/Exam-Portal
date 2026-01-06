import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminAPI } from "../../api";
import {
  AlertCircle,
  Loader,
  TrendingUp,
  CheckCircle,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    fetchStudent();
  }, [id]);

  const fetchStudent = async () => {
    try {
      const res = await adminAPI.getStudent(id);
      setStudent(res.data.student);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load student");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size={36} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!student || error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white rounded-2xl shadow p-8 max-w-md text-center">
          <AlertCircle size={48} className="text-rose-600 mx-auto mb-4" />
          <p className="text-rose-600 mb-6">{error || "Student not found"}</p>
          <button
            onClick={() => navigate("/admin/students")}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold"
          >
            Back to Students
          </button>
        </div>
      </div>
    );
  }

  const total = student.submissions.length;
  const submitted = student.submissions.filter((s) => s.submitted).length;
  const avg =
    submitted > 0
      ? (
          student.submissions.reduce(
            (sum, s) => sum + (s.result?.percentage || 0),
            0
          ) / submitted
        ).toFixed(2)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="max-w-7xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate("/admin/students")}
          className="mb-6 text-indigo-600 hover:underline font-semibold"
        >
          ← Back to Students
        </button>

        {/* Header */}
        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                {student.name}
              </h1>
              <p className="text-slate-600 mt-1">Roll No: {student.rollNo}</p>
            </div>
            <span className="px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 font-semibold">
              {student.role}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-3">
            Joined on {new Date(student.createdAt).toLocaleDateString()}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Exams" value={total} />
          <StatCard
            label="Submitted"
            value={submitted}
            icon={<CheckCircle className="text-emerald-500" size={32} />}
          />
          <StatCard
            label="Avg Score"
            value={`${avg}%`}
            icon={<TrendingUp className="text-indigo-500" size={32} />}
          />
          <StatCard label="Pending" value={total - submitted} />
        </div>

        {/* Submissions */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">
            Exam Submissions
          </h2>

          {student.submissions.length === 0 ? (
            <p className="text-center text-slate-600 py-8">
              No submissions yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b">
                  <tr>
                    <Th>Exam</Th>
                    <Th>Status</Th>
                    <Th>Score</Th>
                    <Th>%</Th>
                    <Th>Correct</Th>
                    <Th>Date</Th>
                  </tr>
                </thead>
                <tbody>
                  {student.submissions.map((s) => (
                    <React.Fragment key={s.id}>
                      <tr
                        onClick={() =>
                          setExpanded(expanded === s.id ? null : s.id)
                        }
                        className="border-b hover:bg-slate-50 cursor-pointer"
                      >
                        <Td>
                          <div className="flex items-center gap-2">
                            {expanded === s.id ? (
                              <ChevronDown size={18} />
                            ) : (
                              <ChevronRight size={18} />
                            )}
                            {s.exam?.title}
                          </div>
                        </Td>
                        <Td>
                          <StatusBadge ok={s.submitted} />
                        </Td>
                        <Td>{s.score ?? "—"}</Td>
                        <Td>
                          {s.result ? (
                            <span
                              className={`font-bold ${
                                s.result.percentage >= 60
                                  ? "text-emerald-600"
                                  : s.result.percentage >= 40
                                  ? "text-amber-600"
                                  : "text-rose-600"
                              }`}
                            >
                              {s.result.percentage}%
                            </span>
                          ) : (
                            "—"
                          )}
                        </Td>
                        <Td>
                          {s.result
                            ? `${s.result.correctAnswers}/${s.result.totalQuestions}`
                            : "—"}
                        </Td>
                        <Td>{new Date(s.startTime).toLocaleDateString()}</Td>
                      </tr>

                      {expanded === s.id && s.result && (
                        <tr className="bg-slate-50">
                          <td colSpan="6" className="p-4">
                            <div className="bg-white rounded-xl border p-4 space-y-3">
                              <h4 className="font-bold text-slate-800">
                                Question Breakdown
                              </h4>

                              {s.result.questionDetails.map((q) => (
                                <div
                                  key={q.order}
                                  className={`p-3 rounded-xl border-l-4 ${
                                    !q.attempted
                                      ? "border-slate-400 bg-slate-50"
                                      : q.correct
                                      ? "border-emerald-500 bg-emerald-50"
                                      : "border-rose-500 bg-rose-50"
                                  }`}
                                >
                                  <div className="flex justify-between mb-1">
                                    <p className="font-semibold">
                                      Q{q.order}. {q.questionText}
                                    </p>
                                    <Badge
                                      text={
                                        !q.attempted
                                          ? "Not Attempted"
                                          : q.correct
                                          ? "Correct"
                                          : "Wrong"
                                      }
                                      ok={q.correct}
                                      attempted={q.attempted}
                                    />
                                  </div>

                                  {q.attempted && (
                                    <p className="text-sm">
                                      <span className="font-medium">
                                        Answer:
                                      </span>{" "}
                                      <span
                                        className={
                                          q.correct
                                            ? "text-emerald-700"
                                            : "text-rose-700"
                                        }
                                      >
                                        {q.selectedAnswer}
                                      </span>
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- UI Helpers ---------- */

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-white rounded-2xl shadow p-5 flex justify-between items-center">
      <div>
        <p className="text-slate-600 text-sm font-medium">{label}</p>
        <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
      </div>
      {icon}
    </div>
  );
}

function StatusBadge({ ok }) {
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-bold ${
        ok ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
      }`}
    >
      {ok ? "Submitted" : "In Progress"}
    </span>
  );
}

function Badge({ text, ok, attempted }) {
  const cls = !attempted
    ? "bg-slate-200 text-slate-700"
    : ok
    ? "bg-emerald-200 text-emerald-800"
    : "bg-rose-200 text-rose-800";

  return (
    <span className={`px-2 py-1 rounded text-xs font-bold ${cls}`}>{text}</span>
  );
}

function Th({ children }) {
  return (
    <th className="text-left py-3 px-4 text-slate-600 font-semibold">
      {children}
    </th>
  );
}

function Td({ children }) {
  return <td className="py-3 px-4 text-slate-700">{children}</td>;
}
