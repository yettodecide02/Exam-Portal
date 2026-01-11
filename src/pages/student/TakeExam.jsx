import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { examsAPI, submissionsAPI } from "../../api";
import {
  Loader,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Book,
  Flag,
} from "lucide-react";
import ExamTimer from "../../components/ExamTimer.jsx";

export default function TakeExam() {
  const { examId, submissionId } = useParams();
  const [exam, setExam] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchExam();
    fetchExistingAnswers();
  }, [examId, submissionId]);

  const fetchExam = async () => {
    try {
      const res = await examsAPI.getOne(examId);
      setExam(res.data.exam);
    } catch {
      setError("Failed to load exam");
    } finally {
      setLoading(false);
    }
  };

  const fetchExistingAnswers = async () => {
    try {
      const res = await submissionsAPI.getSubmission(Number(submissionId));
      const existingAnswers = {};
      res.data.submission.answers.forEach((a) => {
        existingAnswers[a.questionId] = a.selectedAnswer;
      });
      setAnswers(existingAnswers);
    } catch {
      console.error("Failed to fetch answers");
    }
  };

  const clearAnswer = async (questionId) => {
    setAnswers((prev) => {
      const updated = { ...prev };
      delete updated[questionId];
      return updated;
    });

    try {
      // If your backend supports clearing answers
      await submissionsAPI.submitAnswer(
        Number(submissionId),
        questionId,
        null // or "" depending on backend expectation
      );
    } catch {
      console.error("Failed to clear answer");
    }
  };


  const handleAnswerChange = (value) => {
    const qId = exam.examQuestions[currentQuestionIndex].question.id;
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  const toggleMarkForReview = (questionId) => {
    setMarkedForReview((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const saveAnswer = async (questionId) => {
    if (!answers[questionId]) return;
    try {
      await submissionsAPI.submitAnswer(
        Number(submissionId),
        questionId,
        answers[questionId]
      );
    } catch {
      console.error("Failed to save answer");
    }
  };

  const handleSubmitExam = async () => {
    if (!window.confirm("Submit exam now?")) return;
    setSubmitting(true);
    try {
      const res = await submissionsAPI.submitExam(Number(submissionId));
      navigate(`/student/result/${submissionId}`, {
        state: { result: res.data.result },
        replace: true,
      });
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit exam");
      setSubmitting(false);
    }
  };

  const onTimeExpired = useCallback(async () => {
    try {
      const q = exam.examQuestions[currentQuestionIndex]?.question;
      if (q && answers[q.id]) {
        await submissionsAPI.submitAnswer(
          Number(submissionId),
          q.id,
          answers[q.id]
        );
      }
      const res = await submissionsAPI.submitExam(Number(submissionId));
      navigate(`/student/result/${submissionId}`, {
        state: { result: res.data.result, autoSubmitted: true },
        replace: true,
      });
    } catch {
      alert("Auto submit failed");
    }
  }, [submissionId, exam, currentQuestionIndex, answers, navigate]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader size={32} className="animate-spin text-gray-400" />
      </div>
    );

  if (error || !exam)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <AlertCircle size={48} className="text-red-600" />
      </div>
    );

  const question = exam.examQuestions[currentQuestionIndex].question;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between">
          <div>
            <h1 className="text-2xl font-bold">{exam.title}</h1>
            <p className="text-sm text-gray-600">
              Question {currentQuestionIndex + 1} / {exam.examQuestions.length}
            </p>
          </div>
          <ExamTimer
            examId={examId}
            submissionId={submissionId}
            durationMinutes={exam.totalDuration}
            onTimeExpired={onTimeExpired}
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Question */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow p-6">
          {question.subject && (
            <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-semibold">
              <Book size={14} />
              {question.subject}
            </div>
          )}

          <p className="text-lg font-semibold mb-4">{question.questionText}</p>

          {question.questionImage && (
            <img
              src={question.questionImage}
              alt="Question"
              className="max-w-lg rounded border mb-4"
            />
          )}

          {/* OPTIONS */}
          <div className="space-y-3">
            {question.questionType === "MCQ" ? (
              question.options.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex p-4 border-2 rounded-lg cursor-pointer ${
                    answers[question.id] === (opt.optionText || opt.optionImage)
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-300 hover:border-blue-300"
                  }`}
                >
                  <input
                    type="radio"
                    checked={
                      answers[question.id] ===
                      (opt.optionText || opt.optionImage)
                    }
                    onChange={() =>
                      handleAnswerChange(opt.optionText || opt.optionImage)
                    }
                  />
                  <div className="ml-3">
                    {opt.optionText && <p>{opt.optionText}</p>}
                    {opt.optionImage && (
                      <img
                        src={opt.optionImage}
                        className="mt-2 max-w-sm rounded border"
                        alt=""
                      />
                    )}
                  </div>
                </label>
              ))
            ) : (
              <input
                type="text"
                value={answers[question.id] || ""}
                onChange={(e) => handleAnswerChange(e.target.value)}
                className="w-full border-2 rounded-lg px-4 py-3"
              />
            )}
          </div>

          {/* ACTIONS */}
          <div className="flex justify-between items-center mt-6 gap-4">
            <button
              onClick={() => toggleMarkForReview(question.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium ${
                markedForReview[question.id]
                  ? "bg-yellow-500 text-white"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              <Flag size={16} />
              {markedForReview[question.id]
                ? "Unmark Review"
                : "Mark for Review"}
            </button>
            <button
              onClick={() => clearAnswer(question.id)}
              disabled={!answers[question.id]}
              className={`px-4 py-2 rounded-lg font-medium ${
                answers[question.id]
                  ? "bg-red-100 text-red-700 hover:bg-red-200"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              }`}
            >
              Clear Answer
            </button>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  saveAnswer(question.id);
                  if (currentQuestionIndex > 0)
                    setCurrentQuestionIndex(currentQuestionIndex - 1);
                }}
                disabled={currentQuestionIndex === 0}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 rounded-lg"
              >
                <ChevronLeft size={18} /> Previous
              </button>

              {currentQuestionIndex === exam.examQuestions.length - 1 ? (
                <button
                  onClick={() => {
                    saveAnswer(question.id);
                    handleSubmitExam();
                  }}
                  disabled={submitting}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg"
                >
                  {submitting ? "Submitting..." : "Submit Exam"}
                </button>
              ) : (
                <button
                  onClick={() => {
                    saveAnswer(question.id);
                    setCurrentQuestionIndex(currentQuestionIndex + 1);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg"
                >
                  Next <ChevronRight size={18} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="bg-white rounded-xl shadow p-4 sticky top-32">
          <h3 className="font-bold mb-3">Questions</h3>
          <div className="grid grid-cols-4 gap-2">
            {exam.examQuestions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => {
                  saveAnswer(question.id);
                  setCurrentQuestionIndex(idx);
                }}
                className={`w-10 h-10 rounded font-semibold ${
                  idx === currentQuestionIndex
                    ? "bg-blue-600 text-white"
                    : markedForReview[q.question.id]
                    ? "bg-yellow-300"
                    : answers[q.question.id]
                    ? "bg-green-200"
                    : "bg-gray-200"
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
