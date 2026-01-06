import React, { useState, useEffect } from "react";
import { examsAPI } from "../../api";
import {
  Loader,
  AlertCircle,
  Clock,
  ListChecks,
  ArrowLeft,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";

export default function ExamDetail() {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchExam();
  }, [id]);

  const fetchExam = async () => {
    try {
      const res = await examsAPI.getAll();
      const found = res.data.exams.find((e) => e.id === parseInt(id));
      if (!found) {
        setError("Exam not found");
      }
      setExam(found);
    } catch {
      setError("Failed to fetch exam");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- Loading ---------------- */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader size={36} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  /* ---------------- Error ---------------- */
  if (error || !exam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <p className="text-red-600 font-medium mb-6">{error}</p>
          <button
            onClick={() => navigate("/admin/exams")}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-medium transition"
          >
            Back to Exams
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Back */}
        <button
          onClick={() => navigate("/admin/exams")}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium mb-6"
        >
          <ArrowLeft size={18} />
          Back to Exams
        </button>

        {/* Exam Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-2xl shadow-lg p-8 mb-8">
          <h1 className="text-3xl font-bold">{exam.title}</h1>
          {exam.description && (
            <p className="text-indigo-100 mt-2 max-w-3xl">{exam.description}</p>
          )}

          <div className="flex flex-wrap gap-3 mt-5">
            <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
              {exam.status}
            </span>
            <span className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-sm">
              <Clock size={14} /> {exam.totalDuration} min
            </span>
            <span className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full text-sm">
              <ListChecks size={14} /> {exam.examQuestions.length} questions
            </span>
          </div>
        </div>

        {/* Questions */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Questions</h2>

          {exam.examQuestions.length === 0 ? (
            <p className="text-slate-500 text-center py-10">
              No questions added yet
            </p>
          ) : (
            <div className="space-y-6">
              {exam.examQuestions.map((eq, index) => (
                <div
                  key={eq.id}
                  className="border border-slate-200 rounded-xl p-5 hover:shadow-sm transition"
                >
                  {/* Question */}
                  <p className="font-semibold text-slate-800 mb-2">
                    Q{index + 1}. {eq.question.questionText}
                  </p>

                  {eq.question.questionImage && (
                    <img
                      src={eq.question.questionImage}
                      alt="Question"
                      className="mt-3 max-w-sm rounded-lg border"
                    />
                  )}

                  {/* Options */}
                  <div className="mt-4 space-y-2 ml-4">
                    {eq.question.questionType === "MCQ" ? (
                      eq.question.options.map((opt) => {
                        const isCorrect =
                          String(opt.order) === eq.question.correctAnswer;

                        return (
                          <div
                            key={opt.id}
                            className={`flex gap-3 p-2 rounded-lg ${
                              isCorrect
                                ? "bg-emerald-50 border border-emerald-200"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            <span className="font-semibold text-slate-500">
                              {String.fromCharCode(64 + opt.order)}.
                            </span>
                            <div>
                              {opt.optionText && (
                                <p className="text-slate-700">
                                  {opt.optionText}
                                </p>
                              )}
                              {opt.optionImage && (
                                <img
                                  src={opt.optionImage}
                                  alt="Option"
                                  className="mt-1 max-w-xs rounded border"
                                />
                              )}
                              {isCorrect && (
                                <span className="text-emerald-600 font-semibold text-sm">
                                  ✓ Correct
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <>
                        {["true", "false"].map((val) => (
                          <div
                            key={val}
                            className={`flex items-center gap-3 p-2 rounded-lg ${
                              eq.question.correctAnswer === val
                                ? "bg-emerald-50 border border-emerald-200"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            <span className="font-medium capitalize">
                              {val}
                            </span>
                            {eq.question.correctAnswer === val && (
                              <span className="text-emerald-600 font-semibold text-sm">
                                ✓ Correct
                              </span>
                            )}
                          </div>
                        ))}
                      </>
                    )}
                  </div>

                  {/* Meta */}
                  <div className="flex gap-3 mt-4 text-sm">
                    <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
                      {eq.question.marks} mark
                      {eq.question.marks > 1 ? "s" : ""}
                    </span>
                    <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
                      {eq.question.questionType}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
