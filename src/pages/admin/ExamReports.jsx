import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminAPI, examsAPI } from "../../api";
import {
  AlertCircle,
  BarChart3,
  Download,
  Users,
  TrendingUp,
  ArrowLeft,
  FileText,
} from "lucide-react";

/* ================== MAIN ================== */

export default function ExamReports() {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      setLoading(true);
      const res = await examsAPI.getAll();
      setExams(res.data.exams || []);
    } catch {
      setError("Failed to load exams");
    } finally {
      setLoading(false);
    }
  };

  const loadReport = async (examId) => {
    try {
      setLoading(true);
      const res = await adminAPI.getExamReport(examId);
      setReport(res.data);
      setSelectedExam(exams.find((e) => e.id === examId));
    } catch {
      setError("Failed to load report");
    } finally {
      setLoading(false);
    }
  };

  const downloadExcel = async () => {
    try {
      setDownloading(true);
      const res = await adminAPI.downloadExamReport(selectedExam.id);
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selectedExam.title.replace(/\s+/g, "_")}_Report.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Failed to download report");
    } finally {
      setDownloading(false);
    }
  };

  /* ================== EXAM LIST ================== */

  if (!selectedExam || !report) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <h1 className="text-3xl font-bold text-slate-800">Exam Reports</h1>
          <p className="text-slate-600 mt-1 mb-8">
            Select an exam to view analytics & performance
          </p>

          {error && <ErrorBox message={error} />}

          {loading ? (
            <p className="text-center text-slate-500 py-12">Loading exams…</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {exams.map((exam) => (
                <div
                  key={exam.id}
                  onClick={() => loadReport(exam.id)}
                  className="bg-white rounded-xl shadow hover:shadow-lg transition p-6 cursor-pointer border-l-4 border-indigo-500"
                >
                  <h3 className="text-lg font-bold text-slate-800 mb-1">
                    {exam.title}
                  </h3>
                  <p className="text-sm text-slate-500 mb-4">
                    {exam.description || "No description"}
                  </p>

                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-slate-500">Attempts</p>
                      <p className="text-2xl font-bold text-indigo-600">
                        {exam._count?.studentSubmissions || 0}
                      </p>
                    </div>
                    <StatusBadge status={exam.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ================== REPORT VIEW ================== */

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => {
              setSelectedExam(null);
              setReport(null);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 transition"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              {selectedExam.title}
            </h1>
            <p className="text-slate-600 text-sm">
              Scheduled:{" "}
              {selectedExam.scheduledTime
                ? new Date(selectedExam.scheduledTime).toLocaleString()
                : "Not scheduled"}
            </p>
          </div>
        </div>

        {error && <ErrorBox message={error} />}

        {/* Download */}
        <div className="mb-8">
          <button
            onClick={downloadExcel}
            disabled={downloading}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition"
          >
            <Download size={18} />
            {downloading ? "Downloading…" : "Download Excel"}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-10">
          <Stat
            icon={Users}
            label="Total Students"
            value={report.statistics.totalStudents}
          />
          <Stat
            icon={Users}
            label="Attempted"
            value={report.statistics.attemptedStudents}
            color="emerald"
          />
          <Stat
            icon={BarChart3}
            label="Attendance %"
            value={`${report.statistics.attendancePercentage}%`}
            color="violet"
          />
          <Stat
            icon={TrendingUp}
            label="Avg Score"
            value={`${report.statistics.averageScore}%`}
            color="amber"
          />
          <Stat
            icon={FileText}
            label="Highest Score"
            value={`${report.statistics.highestScore}%`}
            color="indigo"
          />
        </div>

        {/* Tables */}
        <StudentsTable data={report.submissions} />
        <QuestionAnalytics data={report.questionStats} />
      </div>
    </div>
  );
}

/* ================== COMPONENTS ================== */

function Stat({ icon: Icon, label, value, color = "indigo" }) {
  const colors = {
    indigo: "border-indigo-500 text-indigo-600 bg-indigo-50",
    emerald: "border-emerald-500 text-emerald-600 bg-emerald-50",
    amber: "border-amber-500 text-amber-600 bg-amber-50",
    violet: "border-violet-500 text-violet-600 bg-violet-50",
  };

  return (
    <div className={`p-4 rounded-xl border-l-4 ${colors[color]}`}>
      <div className="flex justify-between items-center">
        <div>
          <p className="text-xs text-slate-500">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
        <Icon size={30} opacity={0.4} />
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    PUBLISHED: "bg-emerald-500",
    DRAFT: "bg-amber-500",
    CLOSED: "bg-slate-500",
  };
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs text-white font-semibold ${map[status]}`}
    >
      {status}
    </span>
  );
}

function ErrorBox({ message }) {
  return (
    <div className="mb-6 flex gap-3 bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-lg">
      <AlertCircle size={20} />
      {message}
    </div>
  );
}

/* ================== TABLES ================== */

function StudentsTable({ data }) {
  return (
    <Section title="Student Submissions">
      <table className="w-full text-sm">
        <thead className="bg-slate-100">
          <tr>
            {["Student", "Roll No", "Score", "%", "Correct", "Status"].map(
              (h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left font-semibold text-slate-700"
                >
                  {h}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((s, i) => (
            <tr key={i} className="border-b hover:bg-indigo-50">
              <td className="px-4 py-3 font-medium">{s.studentName}</td>
              <td className="px-4 py-3">{s.studentRollNo}</td>
              <td className="px-4 py-3 text-indigo-600 font-semibold">
                {s.score ?? "-"}
              </td>
              <td className="px-4 py-3">{s.percentage}%</td>
              <td className="px-4 py-3">
                {s.correctAnswers}/{s.totalQuestions}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs text-white ${
                    s.percentage >= 50 ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                >
                  {s.percentage >= 50 ? "Passed" : "Failed"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

function QuestionAnalytics({ data }) {
  return (
    <Section title="Question-wise Analytics">
      <table className="w-full text-sm">
        <thead className="bg-slate-100">
          <tr>
            {["Q#", "Question", "Attempts", "Correct", "Accuracy"].map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left font-semibold text-slate-700"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((q, i) => (
            <tr key={i} className="border-b hover:bg-indigo-50">
              <td className="px-4 py-3 font-semibold text-indigo-600">
                {q.order}
              </td>
              <td className="px-4 py-3">{q.questionText}</td>
              <td className="px-4 py-3">{q.totalAttempts}</td>
              <td className="px-4 py-3 text-emerald-600 font-semibold">
                {q.correctAnswers}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{q.accuracy}%</span>
                  <div className="w-28 bg-slate-200 h-2 rounded-full">
                    <div
                      className={`h-2 rounded-full ${
                        q.accuracy >= 75
                          ? "bg-emerald-500"
                          : q.accuracy >= 50
                          ? "bg-amber-500"
                          : "bg-rose-500"
                      }`}
                      style={{ width: `${q.accuracy}%` }}
                    />
                  </div>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-xl shadow mb-10 overflow-hidden">
      <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-bold">
        {title}
      </div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}
