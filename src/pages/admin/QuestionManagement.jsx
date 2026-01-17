import React, { useState, useEffect } from "react";
import { questionsAPI } from "../../api";
import { Plus, Edit, Trash2, AlertCircle, Loader, Search } from "lucide-react";
import { Link } from "react-router-dom";

export default function QuestionManagement() {
  const [unusedQuestions, setUnusedQuestions] = useState({});
  const [usedQuestions, setUsedQuestions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUsed, setShowUsed] = useState(true);

  useEffect(() => {
    fetchQuestions();  
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const res = await questionsAPI.getAll();
      setUnusedQuestions(res.data.unused || {});
      setUsedQuestions(res.data.used || {});
    } catch {
      setError("Failed to fetch questions");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, isUsed) => {
    if (!window.confirm("Delete this question permanently?")) return;

    setDeleting(id);
    try {
      await questionsAPI.delete(id);

      // Remove from the appropriate state
      if (isUsed) {
        setUsedQuestions((prev) => {
          const updated = { ...prev };
          Object.keys(updated).forEach((subject) => {
            updated[subject] = updated[subject].filter((q) => q.id !== id);
          });
          return updated;
        });
      } else {
        setUnusedQuestions((prev) => {
          const updated = { ...prev };
          Object.keys(updated).forEach((subject) => {
            updated[subject] = updated[subject].filter((q) => q.id !== id);
          });
          return updated;
        });
      }
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete question");
    } finally {
      setDeleting(null);
    }
  };

  // Flatten and filter questions
  const getFilteredQuestions = () => {
    const allQuestions = [];

    const addQuestions = (questionsObj, isUsed) => {
      Object.keys(questionsObj).forEach((subject) => {
        if (subjectFilter !== "ALL" && subject !== subjectFilter) return;

        questionsObj[subject].forEach((q) => {
          if (
            searchQuery &&
            !q.questionText.toLowerCase().includes(searchQuery.toLowerCase())
          ) {
            return;
          }
          allQuestions.push({ ...q, isUsed });
        });
      });
    };

    addQuestions(unusedQuestions, false);
    if (showUsed) {
      addQuestions(usedQuestions, true);
    }

    return allQuestions;
  };

  const filteredQuestions = getFilteredQuestions();

  // Count statistics
  const totalUnused = Object.values(unusedQuestions).reduce(
    (sum, arr) => sum + arr.length,
    0
  );
  const totalUsed = Object.values(usedQuestions).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Question Bank</h1>
            <p className="text-gray-600 mt-1">
              Manage and organize questions for exams
            </p>
          </div>

          <Link
            to="/admin/questions/create"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all"
          >
            <Plus size={18} />
            Create Question
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="text-sm text-gray-600 mb-1">Total Questions</div>
            <div className="text-3xl font-bold text-gray-900">
              {totalUnused + totalUsed}
            </div>
          </div>
          <div className="bg-emerald-50 rounded-xl shadow-sm border border-emerald-200 p-4">
            <div className="text-sm text-emerald-700 mb-1 font-medium">
              Available
            </div>
            <div className="text-3xl font-bold text-emerald-600">
              {totalUnused}
            </div>
          </div>
          <div className="bg-amber-50 rounded-xl shadow-sm border border-amber-200 p-4">
            <div className="text-sm text-amber-700 mb-1 font-medium">
              In Use
            </div>
            <div className="text-3xl font-bold text-amber-600">{totalUsed}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Subject Filter */}
            <div className="flex gap-2">
              {["ALL", "MATH", "PHYSICS", "CHEMISTRY"].map((s) => (
                <button
                  key={s}
                  onClick={() => setSubjectFilter(s)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    subjectFilter === s
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {s === "ALL" ? "All Subjects" : s}
                </button>
              ))}
            </div>

            {/* Show Used Toggle */}
            <button
              onClick={() => setShowUsed(!showUsed)}
              className={`px-4 py-2.5 rounded-lg font-semibold transition-all ${
                showUsed
                  ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
                  : "bg-gray-50 text-gray-500 hover:bg-gray-100"
              }`}
            >
              {showUsed ? "Hide Used" : "Show Used"}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex gap-3 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader size={32} className="animate-spin text-indigo-600 mb-3" />
            <p className="text-gray-500">Loading questions...</p>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search size={24} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No questions found
            </h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your search or filters
            </p>
            <Link
              to="/admin/questions/create"
              className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium"
            >
              <Plus size={16} />
              Create your first question
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((q) => (
              <QuestionCard
                key={q.id}
                question={q}
                onDelete={handleDelete}
                deleting={deleting}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ========= QUESTION CARD COMPONENT ========= */
function QuestionCard({ question: q, onDelete, deleting }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-200 p-6">
      <div className="flex justify-between gap-6">
        {/* Left */}
        <div className="flex-1">
          <div className="flex items-start gap-3 mb-3">
            <h3 className="text-lg font-semibold text-gray-900 flex-1">
              {q.questionText.length > 120
                ? q.questionText.slice(0, 120) + "…"
                : q.questionText}
            </h3>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-2">
            <Badge color={q.questionType === "MCQ" ? "indigo" : "amber"}>
              {q.questionType === "MCQ"
                ? "Multiple Choice"
                : "Fill in the Blanks"}
            </Badge>

            <Badge color="emerald">
              {q.marks} {q.marks > 1 ? "marks" : "mark"}
            </Badge>

            <Badge
              color={
                q.subject === "MATH"
                  ? "blue"
                  : q.subject === "PHYSICS"
                  ? "purple"
                  : "green"
              }
            >
              {q.subject}
            </Badge>

            {q.questionType === "MCQ" && (
              <Badge color="slate">{q.options.length} options</Badge>
            )}

            {q.isUsed && (
              <Badge color="amber">
                Used in {q.examTitles?.length || 0} exam
                {q.examTitles?.length !== 1 ? "s" : ""}
              </Badge>
            )}
          </div>

          {/* Exam Titles */}
          {q.isUsed && q.examTitles && q.examTitles.length > 0 && (
            <div className="mt-3 text-sm text-gray-600">
              <span className="font-medium">Used in:</span>{" "}
              {q.examTitles.join(", ")}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-start gap-2">
          <Link
            to={`/admin/questions/${q.id}/edit`}
            className="p-3 rounded-xl text-indigo-600 hover:bg-indigo-50 transition-colors"
            title="Edit"
          >
            <Edit size={18} />
          </Link>
          <button
            onClick={() => onDelete(q.id, q.isUsed)}
            disabled={deleting === q.id}
            className="p-3 rounded-xl text-red-600 hover:bg-red-50 disabled:bg-gray-100 disabled:text-gray-400 transition-colors"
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
          className="mt-4 max-w-md rounded-xl border border-gray-200 shadow-sm"
        />
      )}

      {/* Options */}
      {q.questionType === "MCQ" && q.options && (
        <div className="mt-5 pt-5 border-t border-gray-200">
          <p className="text-sm font-semibold text-gray-700 mb-3">Options:</p>
          <div className="space-y-2">
            {q.options.map((opt) => {
              const isCorrect =
                opt.id.toString() === q.correctAnswer?.toString();

              return (
                <div
                  key={opt.id}
                  className={`flex items-center gap-3 text-sm px-4 py-2.5 rounded-lg border-2 transition-all ${
                    isCorrect
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold"
                      : "bg-gray-50 border-gray-200 text-gray-700"
                  }`}
                >
                  <span className="font-bold text-gray-500">
                    {String.fromCharCode(64 + opt.order)}.
                  </span>
                  <span className="flex-1">
                    {opt.optionText || "(Image option)"}
                  </span>
                  {isCorrect && (
                    <span className="text-emerald-600 font-bold">
                      ✓ Correct
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {q.questionType === "FILL_IN_THE_BLANKS" && q.correctAnswer && (
        <div className="mt-5 pt-5 border-t border-gray-200">
          <p className="text-sm font-semibold text-gray-700 mb-2">
            Correct Answer:
          </p>
          <div className="text-sm px-4 py-2.5 rounded-lg bg-emerald-50 border-2 border-emerald-200 text-emerald-900 font-semibold">
            {q.correctAnswer}
          </div>
        </div>
      )}
    </div>
  );
}

/* ========= UI HELPERS ========= */
function Badge({ children, color }) {
  const colorMap = {
    indigo: "bg-indigo-100 text-indigo-700 border-indigo-200",
    blue: "bg-blue-100 text-blue-700 border-blue-200",
    purple: "bg-purple-100 text-purple-700 border-purple-200",
    green: "bg-green-100 text-green-700 border-green-200",
    amber: "bg-amber-100 text-amber-700 border-amber-200",
    emerald: "bg-emerald-100 text-emerald-700 border-emerald-200",
    slate: "bg-slate-100 text-slate-700 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold border ${colorMap[color]}`}
    >
      {children}
    </span>
  );
}
