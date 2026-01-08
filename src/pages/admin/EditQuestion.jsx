import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { questionsAPI } from "../../api";
import {
  AlertCircle,
  Loader,
  Upload,
  X,
  Trash2,
  CheckCircle2,
} from "lucide-react";

export default function EditQuestion() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    subject: "MATH",
    questionText: "",
    questionImage: "",
    questionImagePreview: null,
    questionType: "MCQ",
    correctAnswer: "",
    marks: 1,
    options: Array(4)
      .fill(null)
      .map(() => ({
        text: "",
        image: "",
        imagePreview: null,
      })),
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadQuestion();
  }, [id]);

  const loadQuestion = async () => {
    try {
      const res = await questionsAPI.getOne(id);
      const q = res.data.question;

      setFormData({
        subject: q.subject,
        questionText: q.questionText,
        questionImage: q.questionImage || "",
        questionImagePreview: q.questionImage || null,
        questionType: q.questionType,
        correctAnswer: q.correctAnswer,
        marks: Number(q.marks),
        options:
          q.options?.length > 0
            ? q.options.map((o) => ({
                text: o.optionText || "",
                image: o.optionImage || "",
                imagePreview: o.optionImage || null,
              }))
            : Array(4)
                .fill(null)
                .map(() => ({
                  text: "",
                  image: "",
                  imagePreview: null,
                })),
      });
    } catch {
      setError("Failed to load question");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const updateOption = (i, key, value) => {
    const next = [...formData.options];
    next[i][key] = value;
    setFormData({ ...formData, options: next });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.subject) {
      setError("Subject is required");
      return;
    }

    if (!formData.questionText || !formData.correctAnswer) {
      setError("Question text and correct answer are required");
      return;
    }

    setUpdating(true);
    try {
      await questionsAPI.update(id, {
        subject: formData.subject,
        questionText: formData.questionText,
        questionImage: formData.questionImage || undefined,
        questionType: formData.questionType,
        correctAnswer: formData.correctAnswer,
        marks: Number(formData.marks),
        options:
          formData.questionType === "MCQ"
            ? formData.options
                .filter((o) => o.text || o.image)
                .map((o) => ({
                  text: o.text || null,
                  image: o.image || null,
                }))
            : [],
      });

      navigate("/admin/questions");
    } catch (err) {
      setError(err.response?.data?.error || "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this question permanently?")) return;
    setDeleting(true);
    try {
      await questionsAPI.delete(id);
      navigate("/admin/questions");
    } catch {
      setError("Failed to delete question");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <button
          onClick={() => navigate("/admin/questions")}
          className="text-sm text-indigo-600 hover:underline mb-6"
        >
          ← Back to Questions
        </button>

        <div className="bg-white border rounded-xl p-6 mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">
            Edit Question
          </h1>
          <p className="text-sm text-gray-500 mt-1">Question ID: #{id}</p>
        </div>

        {error && (
          <div className="mb-6 flex gap-2 bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-6">
          {/* SUBJECT */}
          <div className="bg-white border rounded-xl p-6">
            <label className="text-sm font-medium text-gray-700">
              Subject *
            </label>
            <select
              value={formData.subject}
              onChange={(e) =>
                setFormData({ ...formData, subject: e.target.value })
              }
              className="mt-2 w-full border rounded-lg px-3 py-2"
            >
              <option value="MATH">Math</option>
              <option value="PHYSICS">Physics</option>
              <option value="CHEMISTRY">Chemistry</option>
            </select>
          </div>

          {/* QUESTION TEXT */}
          <div className="bg-white border rounded-xl p-6">
            <label className="text-sm font-medium text-gray-700">
              Question Text *
            </label>
            <textarea
              value={formData.questionText}
              onChange={(e) =>
                setFormData({ ...formData, questionText: e.target.value })
              }
              rows={4}
              className="mt-2 w-full border rounded-lg px-4 py-2"
            />
          </div>

          {/* IMAGE */}
          <div className="bg-white border rounded-xl p-6">
            <label className="text-sm font-medium text-gray-700">
              Question Image
            </label>

            {formData.questionImagePreview && (
              <div className="relative mt-3 inline-block">
                <img
                  src={formData.questionImagePreview}
                  className="h-40 rounded-lg border"
                />
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      questionImage: "",
                      questionImagePreview: null,
                    })
                  }
                  className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            <label className="mt-4 inline-flex items-center gap-2 cursor-pointer text-indigo-600">
              <Upload size={18} />
              Upload image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const b64 = await handleImageUpload(e.target.files[0]);
                  setFormData({
                    ...formData,
                    questionImage: b64,
                    questionImagePreview: b64,
                  });
                }}
              />
            </label>
          </div>

          {/* TYPE & MARKS */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white border rounded-xl p-6">
              <label className="text-sm font-medium text-gray-700">
                Question Type
              </label>
              <select
                value={formData.questionType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    questionType: e.target.value,
                    correctAnswer: "",
                  })
                }
                className="mt-2 w-full border rounded-lg px-3 py-2"
              >
                <option value="MCQ">MCQ</option>
                <option value="FILL_IN_THE_BLANKS">
                  Fill in the Blanks
                </option>
              </select>
            </div>

            <div className="bg-white border rounded-xl p-6">
              <label className="text-sm font-medium text-gray-700">Marks</label>
              <input
                type="number"
                min={1}
                value={formData.marks}
                onChange={(e) =>
                  setFormData({ ...formData, marks: e.target.value })
                }
                className="mt-2 w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>

          {/* OPTIONS */}
          {formData.questionType === "MCQ" && (
            <div className="bg-white border rounded-xl p-6">
              <h3 className="font-medium mb-4">Options</h3>

              <div className="space-y-4">
                {formData.options.map((opt, i) => {
                  const selected =
                    formData.correctAnswer === (opt.text || opt.image);

                  return (
                    <div
                      key={i}
                      className={`border rounded-lg p-4 transition ${
                        selected
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex gap-3 items-center">
                        <span className="font-bold">
                          {String.fromCharCode(65 + i)}
                        </span>

                        <input
                          value={opt.text}
                          onChange={(e) =>
                            updateOption(i, "text", e.target.value)
                          }
                          placeholder="Option text"
                          className="flex-1 border rounded px-3 py-2"
                        />

                        <input
                          type="radio"
                          checked={selected}
                          onChange={() =>
                            setFormData({
                              ...formData,
                              correctAnswer: opt.text || opt.image,
                            })
                          }
                        />

                        {selected && (
                          <CheckCircle2
                            size={18}
                            className="text-indigo-600"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ACTION BAR */}
          <div className="flex gap-4 sticky bottom-4">
            <button
              disabled={updating}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg"
            >
              {updating ? "Updating..." : "Update Question"}
            </button>

            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white px-6 rounded-lg"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
