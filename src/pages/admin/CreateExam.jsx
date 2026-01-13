import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { examsAPI, questionsAPI } from "../../api";
import {
  Plus,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Clock,
  Calendar,
  FileText,
  Search,
  ChevronDown,
  X,
} from "lucide-react";

const SUBJECTS = ["MATH", "PHYSICS", "CHEMISTRY"];

const SUBJECT_COLORS = {
  MATH: "bg-blue-100 text-blue-700 border-blue-200",
  PHYSICS: "bg-purple-100 text-purple-700 border-purple-200",
  CHEMISTRY: "bg-green-100 text-green-700 border-green-200",
};

export default function CreateExam() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    totalDuration: 60,
    scheduledTime: "",
  });

  const [unusedQuestions, setUnusedQuestions] = useState({});
  const [usedQuestions, setUsedQuestions] = useState({});
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSubject, setFilterSubject] = useState("ALL");
  const [showUsed, setShowUsed] = useState(true);

  const [loading, setLoading] = useState(false);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await questionsAPI.getAll();
      setUnusedQuestions(res.data.unused || {});
      setUsedQuestions(res.data.used || {});
    } catch {
      setError("Failed to load questions");
    } finally {
      setQuestionsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const allQuestionIds = useMemo(() => {
    const ids = [];
    Object.values(unusedQuestions).forEach((arr) =>
      arr.forEach((q) => ids.push(q.id))
    );
    Object.values(usedQuestions).forEach((arr) =>
      arr.forEach((q) => ids.push(q.id))
    );
    return ids;
  }, [unusedQuestions, usedQuestions]);

  const toggleQuestion = (id) => {
    setSelectedQuestions((p) =>
      p.includes(id) ? p.filter((q) => q !== id) : [...p, id]
    );
  };

  const totalMarks = useMemo(() => {
    let total = 0;
    [
      ...Object.values(unusedQuestions),
      ...Object.values(usedQuestions),
    ].forEach((arr) => {
      arr.forEach((q) => {
        if (selectedQuestions.includes(q.id)) {
          total += q.marks || 0;
        }
      });
    });
    return total;
  }, [selectedQuestions, unusedQuestions, usedQuestions]);

  const filteredQuestions = useMemo(() => {
    const filter = (questions) => {
      const result = {};
      Object.keys(questions).forEach((subject) => {
        if (filterSubject !== "ALL" && subject !== filterSubject) return;

        const filtered =
          questions[subject]?.filter((q) =>
            q.questionText?.toLowerCase().includes(searchQuery.toLowerCase())
          ) || [];

        if (filtered.length > 0) {
          result[subject] = filtered;
        }
      });
      return result;
    };

    return {
      unused: filter(unusedQuestions),
      used: filter(usedQuestions),
    };
  }, [unusedQuestions, usedQuestions, searchQuery, filterSubject]);

  const filteredQuestionIds = useMemo(() => {
    const ids = [];
    Object.values(filteredQuestions.unused).forEach((arr) =>
      arr.forEach((q) => ids.push(q.id))
    );
    if (showUsed) {
      Object.values(filteredQuestions.used).forEach((arr) =>
        arr.forEach((q) => ids.push(q.id))
      );
    }
    return ids;
  }, [filteredQuestions, showUsed]);

  const allFilteredSelected =
    filteredQuestionIds.length > 0 &&
    filteredQuestionIds.every((id) => selectedQuestions.includes(id));

  const handleSelectAll = () => {
    if (allFilteredSelected) {
      // Deselect all filtered questions
      setSelectedQuestions((prev) =>
        prev.filter((id) => !filteredQuestionIds.includes(id))
      );
    } else {
      // Select all filtered questions
      setSelectedQuestions((prev) => {
        const newSet = new Set([...prev, ...filteredQuestionIds]);
        return Array.from(newSet);
      });
    }
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title || selectedQuestions.length === 0) {
      setError("Exam title and at least one question are required");
      return;
    }

    setLoading(true);
    try {
      const examRes = await examsAPI.create(formData);
      await examsAPI.addQuestions(examRes.data.exam.id, selectedQuestions);
      navigate("/admin/exams");
    } catch {
      setError("Failed to create exam");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Create New Exam
          </h1>
          <p className="text-gray-600">
            Configure exam details and select questions to include
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 bg-red-50 border border-red-200 p-4 rounded-xl text-red-700">
            <AlertCircle size={20} className="flex-shrink-0" />
            <span className="font-medium">{error}</span>
            <button onClick={() => setError("")} className="ml-auto">
              <X size={18} />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* EXAM DETAILS SIDEBAR */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm sticky top-6">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">
                  Exam Configuration
                </h2>
              </div>

              <form onSubmit={handleCreateExam} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FileText size={16} className="inline mr-1.5 mb-0.5" />
                    Exam Title *
                  </label>
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Mid-Term Physics Assessment"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                    placeholder="Brief description of the exam..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock size={16} className="inline mr-1.5 mb-0.5" />
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    name="totalDuration"
                    value={formData.totalDuration}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    min="1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar size={16} className="inline mr-1.5 mb-0.5" />
                    Scheduled Time
                  </label>
                  <input
                    type="datetime-local"
                    name="scheduledTime"
                    value={formData.scheduledTime}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>

                {/* Summary Stats */}
                <div className="pt-4 border-t border-gray-100">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-indigo-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-indigo-600">
                        {selectedQuestions.length}
                      </div>
                      <div className="text-xs text-indigo-700 font-medium">
                        Questions
                      </div>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-emerald-600">
                        {totalMarks}
                      </div>
                      <div className="text-xs text-emerald-700 font-medium">
                        Total Marks
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || selectedQuestions.length === 0}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-3 rounded-xl font-semibold hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 size={18} className="animate-spin" />
                      Creating Exam...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <CheckCircle2 size={18} />
                      Create Exam
                    </span>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* QUESTIONS PANEL */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm">
              {/* Questions Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Question Bank
                  </h2>
                  <Link
                    to="/admin/questions/create"
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                  >
                    <Plus size={16} />
                    New Question
                  </Link>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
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
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all bg-white"
                  >
                    <option value="ALL">All Subjects</option>
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => setShowUsed(!showUsed)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      showUsed
                        ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                    }`}
                  >
                    {showUsed ? "Hide Used" : "Show Used"}
                  </button>

                  <button
                    onClick={handleSelectAll}
                    disabled={filteredQuestionIds.length === 0}
                    className={`px-4 py-2 rounded-lg font-medium transition-all border-2 ${
                      allFilteredSelected
                        ? "bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700 hover:border-indigo-700"
                        : "bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {allFilteredSelected ? "Deselect All" : "Select All"}
                  </button>
                </div>
              </div>

              {/* Questions List */}
              <div className="p-6">
                {questionsLoading ? (
                  <div className="py-16 flex flex-col items-center justify-center">
                    <Loader2
                      size={32}
                      className="animate-spin text-indigo-600 mb-3"
                    />
                    <p className="text-gray-500">Loading questions...</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* UNUSED QUESTIONS */}
                    {Object.keys(filteredQuestions.unused).length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <div className="h-1 w-1 rounded-full bg-emerald-500"></div>
                          <h3 className="text-sm font-semibold text-emerald-600 uppercase tracking-wide">
                            Available Questions
                          </h3>
                          <div className="flex-1 h-px bg-emerald-100"></div>
                        </div>

                        {SUBJECTS.map(
                          (subject) =>
                            filteredQuestions.unused[subject]?.length > 0 && (
                              <div key={subject} className="mb-4">
                                <div
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold mb-3 border ${SUBJECT_COLORS[subject]}`}
                                >
                                  {subject}
                                </div>

                                <div className="space-y-2">
                                  {filteredQuestions.unused[subject].map(
                                    (q) => (
                                      <QuestionCard
                                        key={q.id}
                                        q={q}
                                        selectedQuestions={selectedQuestions}
                                        toggleQuestion={toggleQuestion}
                                      />
                                    )
                                  )}
                                </div>
                              </div>
                            )
                        )}
                      </div>
                    )}

                    {/* USED QUESTIONS */}
                    {showUsed &&
                      Object.keys(filteredQuestions.used).length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-4">
                            <div className="h-1 w-1 rounded-full bg-amber-500"></div>
                            <h3 className="text-sm font-semibold text-amber-600 uppercase tracking-wide">
                              Previously Used Questions
                            </h3>
                            <div className="flex-1 h-px bg-amber-100"></div>
                          </div>

                          {SUBJECTS.map(
                            (subject) =>
                              filteredQuestions.used[subject]?.length > 0 && (
                                <div key={subject} className="mb-4">
                                  <div
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold mb-3 border opacity-70 ${SUBJECT_COLORS[subject]}`}
                                  >
                                    {subject}
                                  </div>

                                  <div className="space-y-2">
                                    {filteredQuestions.used[subject].map(
                                      (q) => (
                                        <QuestionCard
                                          key={q.id}
                                          q={q}
                                          selectedQuestions={selectedQuestions}
                                          toggleQuestion={toggleQuestion}
                                          used
                                        />
                                      )
                                    )}
                                  </div>
                                </div>
                              )
                          )}
                        </div>
                      )}

                    {/* Empty State */}
                    {Object.keys(filteredQuestions.unused).length === 0 &&
                      Object.keys(filteredQuestions.used).length === 0 && (
                        <div className="py-16 text-center">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search size={24} className="text-gray-400" />
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            No questions found
                          </h3>
                          <p className="text-gray-500 mb-4">
                            Try adjusting your search or filters
                          </p>
                          <Link
                            to="/admin/questions/create"
                            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium"
                          >
                            <Plus size={16} />
                            Create a new question
                          </Link>
                        </div>
                      )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- QUESTION CARD ---------------- */
function QuestionCard({ q, selectedQuestions, toggleQuestion, used }) {
  const isSelected = selectedQuestions.includes(q.id);

  return (
    <label
      className={`group flex gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
        isSelected
          ? "border-indigo-600 bg-indigo-50 shadow-sm"
          : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
      } ${used ? "opacity-75" : ""}`}
    >
      <div className="flex items-start pt-0.5">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => toggleQuestion(q.id)}
          className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer transition-all"
        />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 mb-3 leading-relaxed">
          {q.questionText}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
            {q.questionType}
          </span>

          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-100 text-indigo-700 border border-indigo-200">
            {q.marks} {q.marks === 1 ? "mark" : "marks"}
          </span>

          {used && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-amber-100 text-amber-700 border border-amber-200">
              Previously Used
            </span>
          )}
        </div>
      </div>
    </label>
  );
}
