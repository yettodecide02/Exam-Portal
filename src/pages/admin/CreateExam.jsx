import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { examsAPI, questionsAPI } from "../../api";
import { Plus, AlertCircle, Loader2, CheckCircle } from "lucide-react";

export default function CreateExam() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    totalDuration: 60,
    scheduledTime: "",
  });

  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [error, setError] = useState("");
  const [examCreated, setExamCreated] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const res = await questionsAPI.getAll();
      setQuestions(res.data.questions || []);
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

  /* ---------- Group questions by subject ---------- */
  const groupedQuestions = useMemo(() => {
    const order = ["MATH", "PHYSICS", "CHEMISTRY"];
    return order.map((subject) => ({
      subject,
      questions: questions.filter((q) => q.subject === subject),
    }));
  }, [questions]);

  const allQuestionIds = useMemo(() => questions.map((q) => q.id), [questions]);

  const isAllSelected =
    allQuestionIds.length > 0 &&
    selectedQuestions.length === allQuestionIds.length;

  const toggleSelectAll = () => {
    setSelectedQuestions(isAllSelected ? [] : allQuestionIds);
  };

  const toggleQuestion = (id) => {
    setSelectedQuestions((p) =>
      p.includes(id) ? p.filter((q) => q !== id) : [...p, id]
    );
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
      const examRes = await examsAPI.create({
        ...formData,
        totalDuration: Number(formData.totalDuration),
        scheduledTime: formData.scheduledTime || null,
      });

      await examsAPI.addQuestions(examRes.data.exam.id, selectedQuestions);

      setExamCreated(examRes.data.exam);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create exam");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Success Screen ---------- */
  if (examCreated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-xl border bg-white p-8 text-center">
          <CheckCircle size={56} className="mx-auto text-emerald-600 mb-4" />
          <h2 className="text-xl font-semibold">Exam Created Successfully</h2>
          <p className="mt-2 text-sm text-gray-600">
            <strong>{formData.title}</strong> created with{" "}
            {selectedQuestions.length} questions.
          </p>

          <div className="mt-6 space-y-2">
            <button
              onClick={() => navigate("/admin/exams")}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm text-white"
            >
              Go to Exams
            </button>
            <button
              onClick={() => window.location.reload()}
              className="w-full rounded-lg border py-2.5 text-sm"
            >
              Create Another Exam
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold">Create Exam</h1>
          <p className="text-sm text-gray-500">
            Configure exam details and select questions
          </p>
        </div>

        {error && (
          <div className="mb-6 flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form
          onSubmit={handleCreateExam}
          className="grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          {/* Exam Details */}
          <div className="rounded-xl border bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Exam Details</h2>

            <div className="space-y-4">
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Exam Title"
                className="input"
              />

              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                className="input"
                placeholder="Description"
              />

              <input
                type="number"
                min={1}
                name="totalDuration"
                value={formData.totalDuration}
                onChange={handleChange}
                className="input"
                placeholder="Duration (minutes)"
              />

              <input
                type="datetime-local"
                name="scheduledTime"
                value={formData.scheduledTime}
                onChange={handleChange}
                className="input"
              />

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600 mb-2">
                  Selected Questions:{" "}
                  <span className="font-semibold text-indigo-600">
                    {selectedQuestions.length}
                  </span>
                </p>
                <button
                  disabled={loading}
                  className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm text-white flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  Create Exam
                </button>
              </div>
            </div>
          </div>

          {/* Questions */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Select Questions</h2>
              <Link
                to="/admin/questions/create"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
              >
                <Plus size={16} />
                New Question
              </Link>
            </div>

            {/* Select All */}
            {!questionsLoading && questions.length > 0 && (
              <label className="mb-4 flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={toggleSelectAll}
                  className="h-5 w-5 text-indigo-600"
                />
                Select All Questions
              </label>
            )}

            {questionsLoading ? (
              <div className="py-12 text-center">
                <Loader2 size={28} className="animate-spin mx-auto" />
              </div>
            ) : (
              <div className="space-y-8">
                {groupedQuestions.map(
                  ({ subject, questions }) =>
                    questions.length > 0 && (
                      <div key={subject}>
                        <h3 className="mb-3 text-sm font-semibold uppercase text-gray-600">
                          {subject}
                        </h3>

                        <div className="space-y-3">
                          {questions.map((q) => (
                            <label
                              key={q.id}
                              className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${
                                selectedQuestions.includes(q.id)
                                  ? "border-indigo-600 bg-indigo-50"
                                  : "border-gray-200 bg-white hover:border-indigo-300"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={selectedQuestions.includes(q.id)}
                                onChange={() => toggleQuestion(q.id)}
                                className="mt-1 h-5 w-5"
                              />

                              <div>
                                <p className="font-medium">{q.questionText}</p>
                                <div className="mt-2 flex gap-2 text-xs">
                                  <span className="rounded bg-gray-200 px-2 py-1">
                                    {q.questionType}
                                  </span>
                                  <span className="rounded bg-indigo-100 px-2 py-1 text-indigo-700">
                                    {q.marks} mark
                                    {q.marks > 1 && "s"}
                                  </span>
                                </div>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    )
                )}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
