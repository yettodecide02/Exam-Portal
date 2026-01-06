import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { examsAPI, questionsAPI } from "../../api";
import { Plus, AlertCircle, Loader, CheckCircle2 } from "lucide-react";

export default function EditExam() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    totalDuration: 60,
    scheduledTime: "",
  });

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchExam();
    fetchQuestions();
  }, [id]);

  const fetchExam = async () => {
    try {
      const res = await examsAPI.getAll();
      const found = res.data.exams.find((e) => e.id === Number(id));
      if (!found) return setError("Exam not found");

      setExam(found);
      setFormData({
        title: found.title,
        description: found.description || "",
        totalDuration: found.totalDuration,
        scheduledTime: found.scheduledTime
          ? new Date(found.scheduledTime).toISOString().slice(0, 16)
          : "",
      });
      setSelectedQuestions(found.examQuestions.map((q) => q.questionId));
    } catch {
      setError("Failed to load exam");
    } finally {
      setLoading(false);
    }
  };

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

  const toggleQuestion = (qid) => {
    setSelectedQuestions((prev) =>
      prev.includes(qid) ? prev.filter((id) => id !== qid) : [...prev, qid]
    );
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title || selectedQuestions.length === 0) {
      setError("Exam title and at least one question are required");
      return;
    }

    setUpdating(true);
    try {
      await examsAPI.update(Number(id), {
        ...formData,
        totalDuration: Number(formData.totalDuration),
        scheduledTime: formData.scheduledTime || null,
      });

      await examsAPI.addQuestions(Number(id), selectedQuestions);
      navigate("/admin/exams");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update exam");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size={32} className="animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      <div className="max-w-7xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate("/admin/exams")}
          className="text-sm text-indigo-600 hover:underline mb-6"
        >
          ← Back to exams
        </button>

        <div className="grid grid-cols-12 gap-6">
          {/* LEFT PANEL */}
          <form
            onSubmit={handleUpdate}
            className="col-span-12 lg:col-span-4 bg-white border rounded-xl p-6 sticky top-6 h-fit"
          >
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Exam Details
            </h2>

            {error && (
              <div className="mb-4 flex gap-2 text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Exam Title *
                </label>
                <input
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  value={formData.totalDuration}
                  onChange={(e) =>
                    setFormData({ ...formData, totalDuration: e.target.value })
                  }
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Scheduled Time
                </label>
                <input
                  type="datetime-local"
                  value={formData.scheduledTime}
                  onChange={(e) =>
                    setFormData({ ...formData, scheduledTime: e.target.value })
                  }
                  className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between text-sm mb-3">
                  <span className="text-gray-600">Selected Questions</span>
                  <span className="font-semibold text-indigo-600">
                    {selectedQuestions.length}
                  </span>
                </div>

                <button
                  disabled={updating}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm flex items-center justify-center gap-2"
                >
                  {updating && <Loader size={16} className="animate-spin" />}
                  Update Exam
                </button>
              </div>

              <div className="text-xs text-gray-500">
                Status:{" "}
                <span className="font-medium text-gray-700">{exam.status}</span>
              </div>
            </div>
          </form>

          {/* RIGHT PANEL */}
          <div className="col-span-12 lg:col-span-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Question Bank
              </h2>
              <Link
                to="/admin/questions"
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm"
              >
                <Plus size={16} />
                Manage Questions
              </Link>
            </div>

            {questionsLoading ? (
              <div className="flex justify-center py-10">
                <Loader size={28} className="animate-spin text-gray-400" />
              </div>
            ) : (
              <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
                {questions.map((q) => {
                  const selected = selectedQuestions.includes(q.id);
                  return (
                    <label
                      key={q.id}
                      className={`flex gap-3 p-4 rounded-lg border cursor-pointer transition ${
                        selected
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-gray-200 bg-white hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleQuestion(q.id)}
                        className="mt-1"
                      />

                      <div className="flex-1">
                        <p className="font-medium text-gray-800">
                          {q.questionText}
                        </p>

                        <div className="flex gap-2 mt-2 text-xs">
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                            {q.questionType}
                          </span>
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded">
                            {q.marks} mark{q.marks > 1 && "s"}
                          </span>
                        </div>
                      </div>

                      {selected && (
                        <CheckCircle2
                          size={18}
                          className="text-indigo-600 mt-1"
                        />
                      )}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
