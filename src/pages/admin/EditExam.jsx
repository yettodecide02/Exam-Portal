import { useParams, useNavigate, Link } from "react-router-dom";
import { examsAPI, questionsAPI, examKeysAPI } from "../../api";
import { useEffect, useState, useMemo } from "react";

import {
  Plus,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Upload,
  FileText,
  Trash2,
  ArrowLeft,
} from "lucide-react";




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

  const [examKey, setExamKey] = useState(null);
  const [uploadingKey, setUploadingKey] = useState(false);
  const [keyError, setKeyError] = useState("");

  useEffect(() => {
    fetchExam();
    fetchQuestions();
    fetchExamKey();
  }, [id]);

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

  const fetchExam = async () => {
    try {
      const res = await examsAPI.getAll();
      const found = res.data.exams.find((e) => e.id === Number(id));
      if (!found) throw new Error();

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

  const fetchExamKey = async () => {
    try {
      const res = await examKeysAPI.getByExam(id);
      setExamKey(res.data);
    } catch {
      setExamKey(null);
    }
  };
  const handleKeyUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setKeyError("Only PDF files are allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setKeyError("Maximum file size is 5MB");
      return;
    }

    setUploadingKey(true);
    setKeyError("");

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result.split(",")[1]; // IMPORTANT
        await examKeysAPI.createOrUpdate(id, base64);
        await fetchExamKey();
      } catch (err) {
        setKeyError(err.response?.data?.error || "Upload failed");
        console.log(err);
        
      } finally {
        setUploadingKey(false);
      }
    };

    reader.onerror = () => {
      setKeyError("Failed to read file");
      setUploadingKey(false);
    };

    reader.readAsDataURL(file);
  };

  const handleDeleteKey = async () => {
    if (!examKey || !window.confirm("Delete answer key?")) return;
    try {
      await examKeysAPI.delete(examKey.id);
      setExamKey(null);
    } catch {
      setKeyError("Failed to delete answer key");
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
      setError("Title and at least one question are required");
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
    } catch {
      setError("Failed to update exam");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={36} className="animate-spin text-gray-400" />
      </div>
    );
  }
  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate("/admin/exams")}
          className="flex items-center gap-2 text-sm text-indigo-600 hover:underline mb-6"
        >
          <ArrowLeft size={16} />
          Back to exams
        </button>

        <div className="grid grid-cols-12 gap-6">
          {/* LEFT */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <form
              onSubmit={handleUpdate}
              className="bg-white rounded-xl border p-6 sticky top-6"
            >
              <h2 className="text-lg font-semibold mb-4">Exam Details</h2>

              {error && (
                <div className="mb-4 flex gap-2 text-sm text-red-600 bg-red-50 border p-3 rounded">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <input
                  placeholder="Exam title *"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />

                <textarea
                  rows={3}
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />

                <input
                  type="number"
                  min={1}
                  value={formData.totalDuration}
                  onChange={(e) =>
                    setFormData({ ...formData, totalDuration: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />

                <input
                  type="datetime-local"
                  value={formData.scheduledTime}
                  onChange={(e) =>
                    setFormData({ ...formData, scheduledTime: e.target.value })
                  }
                  className="w-full border rounded-lg px-3 py-2 text-sm"
                />

                <button
                  disabled={updating}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg text-sm flex justify-center gap-2"
                >
                  {updating && <Loader2 size={16} className="animate-spin" />}
                  Update Exam
                </button>

                <p className="text-xs text-gray-500">
                  Status: <span className="font-medium">{exam?.status}</span>
                </p>
              </div>
            </form>

            {/* ANSWER KEY */}
            <div className="bg-white border rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4">Answer Key</h2>

              {keyError && (
                <div className="mb-3 text-sm text-red-600 bg-red-50 border p-3 rounded">
                  {keyError}
                </div>
              )}

              {examKey ? (
                <>
                  <div className="flex items-center gap-3 p-3 bg-green-50 border rounded-lg mb-3">
                    <FileText className="text-green-600" />
                    <span className="text-sm flex-1">Answer key uploaded</span>
                    <CheckCircle2 className="text-green-600" />
                  </div>

                  <button
                    onClick={handleDeleteKey}
                    className="w-full flex justify-center gap-2 text-sm text-red-600 bg-red-50 border py-2 rounded-lg"
                  >
                    <Trash2 size={16} />
                    Delete Answer Key
                  </button>
                </>
              ) : (
                <label className="block cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleKeyUpload}
                    className="hidden"
                  />
                  <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-indigo-500 hover:bg-indigo-50">
                    {uploadingKey ? (
                      <Loader2 className="mx-auto animate-spin" />
                    ) : (
                      <>
                        <Upload className="mx-auto mb-2 text-gray-400" />
                        <p className="text-sm font-medium">Upload Answer Key</p>
                        <p className="text-xs text-gray-500">PDF • Max 5MB</p>
                      </>
                    )}
                  </div>
                </label>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div className="col-span-12 lg:col-span-8">
            <div className="flex justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold">Question Bank</h2>

                {!questionsLoading && questions.length > 0 && (
                  <label className="mt-2 flex items-center gap-2 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={toggleSelectAll}
                      className="h-5 w-5 text-indigo-600"
                    />
                    Select All Questions
                  </label>
                )}
              </div>

              <Link
                to="/admin/questions"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm flex gap-2"
              >
                <Plus size={16} />
                Manage Questions
              </Link>
            </div>

            {questionsLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin" />
              </div>
            ) : (
              <div className="space-y-8 max-h-[70vh] overflow-y-auto">
                {groupedQuestions.map(
                  ({ subject, questions }) =>
                    questions.length > 0 && (
                      <div key={subject}>
                        <h3 className="mb-3 text-xs font-semibold uppercase text-gray-500">
                          {subject}
                        </h3>

                        <div className="space-y-3">
                          {questions.map((q) => {
                            const selected = selectedQuestions.includes(q.id);

                            return (
                              <label
                                key={q.id}
                                className={`flex gap-3 p-4 border rounded-lg cursor-pointer ${
                                  selected
                                    ? "bg-indigo-50 border-indigo-400"
                                    : "bg-white hover:bg-gray-50"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={selected}
                                  onChange={() => toggleQuestion(q.id)}
                                  className="mt-1"
                                />

                                <div className="flex-1">
                                  <p className="font-medium">
                                    {q.questionText}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {q.questionType} • {q.marks} marks
                                  </p>
                                </div>

                                {selected && (
                                  <CheckCircle2 className="text-indigo-600" />
                                )}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
