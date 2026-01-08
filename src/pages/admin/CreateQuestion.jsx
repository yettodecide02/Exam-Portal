import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { questionsAPI } from "../../api";
import { AlertCircle, Loader, Upload, X, CheckCircle2 } from "lucide-react";

export default function CreateQuestion() {
  const [formData, setFormData] = useState({
    subject: "MATH",
    questionText: "",
    questionImage: "",
    questionImagePreview: null,
    questionType: "MCQ",
    correctAnswer: "",
    marks: 4,
    options: Array(4)
      .fill(null)
      .map(() => ({
        text: "",
        image: "",
        imagePreview: null,
      })),
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleImageUpload = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSubmit = async (e) => {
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

    setLoading(true);
    try {
      const payload = {
        subject: formData.subject,
        questionText: formData.questionText,
        questionImage: formData.questionImage || undefined,
        questionType: formData.questionType,
        correctAnswer: formData.correctAnswer,
        marks: Number(formData.marks),
      };

      if (formData.questionType === "MCQ") {
        payload.options = formData.options
          .filter((o) => o.text || o.image)
          .map((o) => ({
            text: o.text || null,
            image: o.image || null,
          }));
      }

      await questionsAPI.create(payload);
      navigate("/admin/questions");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create question");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-semibold text-gray-800">
          Create Question
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Add questions to your exam question bank
        </p>

        {error && (
          <div className="mt-6 flex gap-2 items-start bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
            <AlertCircle size={18} className="mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-8 bg-white border border-gray-200 rounded-xl p-8"
        >
          {/* Subject */}
          <section>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subject *
            </label>
            <select
              value={formData.subject}
              onChange={(e) =>
                setFormData({ ...formData, subject: e.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm"
            >
              <option value="MATH">Math</option>
              <option value="PHYSICS">Physics</option>
              <option value="CHEMISTRY">Chemistry</option>
            </select>
          </section>

          {/* Question */}
          <section>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Question *
            </label>
            <textarea
              rows={4}
              value={formData.questionText}
              onChange={(e) =>
                setFormData({ ...formData, questionText: e.target.value })
              }
              placeholder="Enter the question text"
              className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </section>

          {/* Question Image */}
          <section>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Question Image (optional)
            </label>

            {formData.questionImagePreview ? (
              <div className="relative inline-block">
                <img
                  src={formData.questionImagePreview}
                  className="h-32 rounded border"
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
                  className="absolute -top-2 -right-2 bg-red-600 text-white p-1 rounded-full"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <label className="flex items-center gap-2 px-4 py-3 border border-dashed rounded-lg cursor-pointer text-sm text-gray-600 hover:bg-gray-50">
                <Upload size={16} />
                Upload image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={async (e) => {
                    const base64 = await handleImageUpload(e.target.files[0]);
                    setFormData({
                      ...formData,
                      questionImage: base64,
                      questionImagePreview: base64,
                    });
                  }}
                />
              </label>
            )}
          </section>

          {/* Type + Marks */}
          <section className="grid grid-cols-2 gap-6">
            <div>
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
                className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
              >
                <option value="MCQ">Multiple Choice</option>
                <option value="FILL_IN_THE_BLANKS">Fill in the Blanks</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Marks</label>
              <input
                type="number"
                min="1"
                value={formData.marks}
                onChange={(e) =>
                  setFormData({ ...formData, marks: e.target.value })
                }
                className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </section>

          {/* MCQ Options */}
          {formData.questionType === "MCQ" && (
            <section>
              <h3 className="text-sm font-semibold text-gray-700 mb-4">
                Options
              </h3>

              <div className="grid md:grid-cols-2 gap-4">
                {formData.options.map((opt, i) => {
                  const isCorrect =
                    formData.correctAnswer === (opt.text || opt.image);

                  return (
                    <div
                      key={i}
                      className={`border rounded-lg p-4 space-y-3 ${
                        isCorrect
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-600">
                          Option {String.fromCharCode(65 + i)}
                        </span>
                        {isCorrect && (
                          <CheckCircle2 size={18} className="text-indigo-600" />
                        )}
                      </div>

                      <input
                        type="text"
                        placeholder="Option text"
                        value={opt.text}
                        onChange={(e) => {
                          const options = [...formData.options];
                          options[i].text = e.target.value;
                          setFormData({ ...formData, options });
                        }}
                        className="w-full border rounded px-3 py-2 text-sm"
                      />

                      <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer">
                        <Upload size={14} />
                        Upload image
                        <input
                          hidden
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const base64 = await handleImageUpload(
                              e.target.files[0]
                            );
                            const options = [...formData.options];
                            options[i].image = base64;
                            options[i].imagePreview = base64;
                            setFormData({ ...formData, options });
                          }}
                        />
                      </label>

                      {(opt.text || opt.image) && (
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                          <input
                            type="radio"
                            checked={isCorrect}
                            onChange={() =>
                              setFormData({
                                ...formData,
                                correctAnswer: opt.text || opt.image,
                              })
                            }
                          />
                          Mark as correct
                        </label>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Fill in the blanks */}
          {formData.questionType === "FILL_IN_THE_BLANKS" && (
            <section>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Correct Answer *
              </label>
              <input
                type="text"
                value={formData.correctAnswer}
                onChange={(e) =>
                  setFormData({ ...formData, correctAnswer: e.target.value })
                }
                className="w-full rounded-lg border px-4 py-2 text-sm"
              />
            </section>
          )}

          <div className="pt-4 border-t">
            <button
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg flex items-center justify-center gap-2 font-medium"
            >
              {loading && <Loader size={18} className="animate-spin" />}
              Create Question
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
