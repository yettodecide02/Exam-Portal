import React, { useState, useEffect } from "react";
import { questionsAPI } from "../../api";
import { Plus, Edit, Trash2, AlertCircle, Loader } from "lucide-react";
import { Link } from "react-router-dom";

export default function QuestionManagement() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [subjectFilter, setSubjectFilter] = useState("ALL");

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const res = await questionsAPI.getAll();
      setQuestions(res.data.questions || []);
    } catch {
      setError("Failed to fetch questions");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this question permanently?")) return;

    setDeleting(id);
    try {
      await questionsAPI.delete(id);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete question");
    } finally {
      setDeleting(null);
    }
  };

  const filteredQuestions =
    subjectFilter === "ALL"
      ? questions
      : questions.filter((q) => q.subject === subjectFilter);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-3">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Questions</h1>
            <p className="text-slate-600 mt-1">
              Manage question bank for exams
            </p>
          </div>

          <Link
            to="/admin/questions/create"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold shadow transition"
          >
            <Plus size={18} />
            Create Question
          </Link>
        </div>

        {/* Subject Filter */}
        <div className="flex gap-2 mb-6">
          {["ALL", "MATH", "PHYSICS", "CHEMISTRY"].map((s) => (
            <button
              key={s}
              onClick={() => setSubjectFilter(s)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                subjectFilter === s
                  ? "bg-indigo-600 text-white"
                  : "bg-white border hover:bg-slate-50"
              }`}
            >
              {s === "ALL" ? "All Subjects" : s}
            </button>
          ))}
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
        ) : filteredQuestions.length === 0 ? (
          <div className="bg-white rounded-2xl shadow p-12 text-center">
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              No questions found
            </h3>
            <p className="text-slate-600">Try switching subject filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((q) => (
              <div
                key={q.id}
                className="bg-white rounded-2xl shadow hover:shadow-lg transition border-l-4 border-indigo-500 p-6"
              >
                <div className="flex justify-between gap-6">
                  {/* Left */}
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-800">
                      {q.questionText.length > 120
                        ? q.questionText.slice(0, 120) + "…"
                        : q.questionText}
                    </h3>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Badge
                        color={q.questionType === "MCQ" ? "indigo" : "amber"}
                      >
                        {q.questionType === "MCQ"
                          ? "MCQ"
                          : "Fill in the Blanks"}
                      </Badge>

                      <Badge color="emerald">
                        {q.marks} mark{q.marks > 1 ? "s" : ""}
                      </Badge>

                      <Badge
                        color={
                          q.subject === "MATH"
                            ? "indigo"
                            : q.subject === "PHYSICS"
                            ? "violet"
                            : "amber"
                        }
                      >
                        {q.subject}
                      </Badge>

                      {q.questionType === "MCQ" && (
                        <Badge color="slate">{q.options.length} options</Badge>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-start gap-2">
                    <IconButton
                      to={`/admin/questions/${q.id}/edit`}
                      icon={Edit}
                      color="indigo"
                      title="Edit"
                    />
                    <button
                      onClick={() => handleDelete(q.id)}
                      disabled={deleting === q.id}
                      className="p-3 rounded-xl text-rose-600 hover:bg-rose-100 disabled:bg-slate-100 disabled:text-slate-400 transition"
                      title="Delete"
                    >
                      {deleting === q.id ? (
                        <Loader size={18} className="animate-spin" />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Image */}
                {q.questionImage && (
                  <img
                    src={q.questionImage}
                    alt="Question"
                    className="mt-4 max-w-sm rounded-xl border"
                  />
                )}

                {/* Options */}
                {q.questionType === "MCQ" && (
                  <div className="mt-5 pt-4 border-t border-slate-200">
                    <p className="text-sm font-semibold text-slate-600 mb-2">
                      Options
                    </p>
                    <div className="space-y-1">
                      {q.options.map((opt) => {
                        const isCorrect =
                          opt.id.toString() === q.correctAnswer.toString();

                        return (
                          <div
                            key={opt.id}
                            className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg ${
                              isCorrect
                                ? "bg-emerald-50 text-emerald-800 font-semibold"
                                : "text-slate-700"
                            }`}
                          >
                            <span className="font-bold">
                              {String.fromCharCode(64 + opt.order)}.
                            </span>
                            {opt.optionText || "(Image option)"}
                            {isCorrect && <span className="ml-auto">✓</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {q.questionType === "FILL_IN_THE_BLANKS" && (
                  <div className="mt-5 pt-4 border-t border-slate-200">
                    <p className="text-sm font-semibold text-slate-600 mb-2">
                      Correct Answer
                    </p>
                    <div className="text-sm px-3 py-2 rounded-lg bg-emerald-50 text-emerald-800 font-semibold">
                      {q.correctAnswer}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ========= UI HELPERS ========= */

function Badge({ children, color }) {
  const map = {
    indigo: "bg-indigo-100 text-indigo-700",
    violet: "bg-violet-100 text-violet-700",
    amber: "bg-amber-100 text-amber-700",
    emerald: "bg-emerald-100 text-emerald-700",
    slate: "bg-slate-200 text-slate-700",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold ${map[color]}`}>
      {children}
    </span>
  );
}

function IconButton({ to, icon: Icon, color, title }) {
  const colors = {
    indigo: "text-indigo-600 hover:bg-indigo-100",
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
