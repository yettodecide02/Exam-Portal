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
  Maximize,
  AlertTriangle,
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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenWarning, setFullscreenWarning] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const navigate = useNavigate();

  // Request fullscreen on component mount
  useEffect(() => {
    const requestFullscreen = async () => {
      try {
        const elem = document.documentElement;
        if (elem.requestFullscreen) {
          await elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) {
          await elem.webkitRequestFullscreen();
        } else if (elem.msRequestFullscreen) {
          await elem.msRequestFullscreen();
        }
      } catch (err) {
        console.log("Fullscreen request failed:", err);
      }
    };

    requestFullscreen();
  }, []);

  // Monitor fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen =
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.msFullscreenElement;

      setIsFullscreen(!!isCurrentlyFullscreen);

      // Show warning if user exits fullscreen
      if (!isCurrentlyFullscreen && exam) {
        setFullscreenWarning(true);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("msfullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "msfullscreenchange",
        handleFullscreenChange
      );
    };
  }, [exam]);

  // Re-enter fullscreen function
  const enterFullscreen = async () => {
    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if (elem.webkitRequestFullscreen) {
        await elem.webkitRequestFullscreen();
      } else if (elem.msRequestFullscreen) {
        await elem.msRequestFullscreen();
      }
      setFullscreenWarning(false);
    } catch (err) {
      console.log("Failed to enter fullscreen:", err);
    }
  };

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
      await submissionsAPI.submitAnswer(Number(submissionId), questionId, null);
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
    setSubmitting(true);
    try {
      const res = await submissionsAPI.submitExam(Number(submissionId));

      // Exit fullscreen before navigating
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        await document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        await document.msExitFullscreen();
      }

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

      // Exit fullscreen before navigating
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      }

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
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all">
            <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-4">
              <AlertCircle size={32} className="text-green-600" />
            </div>

            <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
              Submit Exam?
            </h2>

            <p className="text-center text-gray-600 mb-6">
              Are you sure you want to submit your exam? This action cannot be
              undone.
            </p>

            {/* Statistics */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Questions:</span>
                <span className="font-semibold text-gray-900">
                  {exam.examQuestions.length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Answered:</span>
                <span className="font-semibold text-green-600">
                  {Object.keys(answers).length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Unanswered:</span>
                <span className="font-semibold text-red-600">
                  {exam.examQuestions.length - Object.keys(answers).length}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Marked for Review:</span>
                <span className="font-semibold text-yellow-600">
                  {Object.values(markedForReview).filter(Boolean).length}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitExam}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? "Submitting..." : "Submit Exam"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Warning Banner */}
      {fullscreenWarning && !isFullscreen && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-red-600 text-white px-6 py-4 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle size={24} />
              <div>
                <p className="font-bold">Fullscreen Mode Required</p>
                <p className="text-sm text-red-100">
                  Please return to fullscreen mode to continue your exam
                </p>
              </div>
            </div>
            <button
              onClick={enterFullscreen}
              className="flex items-center gap-2 bg-white text-red-600 px-6 py-2 rounded-lg font-semibold hover:bg-red-50 transition-colors"
            >
              <Maximize size={18} />
              Enter Fullscreen
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div
        className={`bg-white shadow sticky z-20 ${
          fullscreenWarning ? "top-16" : "top-0"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">{exam.title}</h1>
            <p className="text-sm text-gray-600">
              Question {currentQuestionIndex + 1} / {exam.examQuestions.length}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <ExamTimer
              examId={examId}
              submissionId={submissionId}
              durationMinutes={exam.totalDuration}
              onTimeExpired={onTimeExpired}
            />
            {!isFullscreen && (
              <button
                onClick={enterFullscreen}
                className="flex items-center gap-2 px-3 py-2 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-200 transition-colors"
                title="Enter Fullscreen"
              >
                <Maximize size={16} />
              </button>
            )}
          </div>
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
                  className={`flex p-4 border-2 rounded-lg cursor-pointer transition-all ${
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
                    className="mt-1"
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
                className="w-full border-2 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Type your answer here..."
              />
            )}
          </div>

          {/* ACTIONS */}
          <div className="flex flex-wrap justify-between items-center mt-6 gap-4">
            <div className="flex gap-3">
              <button
                onClick={() => toggleMarkForReview(question.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  markedForReview[question.id]
                    ? "bg-yellow-500 text-white hover:bg-yellow-600"
                    : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                }`}
              >
                <Flag size={16} />
                {markedForReview[question.id] ? "Marked" : "Mark for Review"}
              </button>
              <button
                onClick={() => clearAnswer(question.id)}
                disabled={!answers[question.id]}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  answers[question.id]
                    ? "bg-red-100 text-red-700 hover:bg-red-200"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                Clear Answer
              </button>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  saveAnswer(question.id);
                  if (currentQuestionIndex > 0)
                    setCurrentQuestionIndex(currentQuestionIndex - 1);
                }}
                disabled={currentQuestionIndex === 0}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
              >
                <ChevronLeft size={18} /> Previous
              </button>

              {currentQuestionIndex === exam.examQuestions.length - 1 ? (
                <button
                  onClick={() => {
                    saveAnswer(question.id);
                    setShowSubmitModal(true);
                  }}
                  disabled={submitting}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
                >
                  Submit Exam
                </button>
              ) : (
                <button
                  onClick={() => {
                    saveAnswer(question.id);
                    setCurrentQuestionIndex(currentQuestionIndex + 1);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Next <ChevronRight size={18} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="bg-white rounded-xl shadow p-4 sticky top-32 self-start">
          <h3 className="font-bold mb-3">Questions</h3>
          <div className="grid grid-cols-4 gap-2 mb-4">
            {exam.examQuestions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => {
                  saveAnswer(question.id);
                  setCurrentQuestionIndex(idx);
                }}
                className={`w-10 h-10 rounded font-semibold transition-all ${
                  idx === currentQuestionIndex
                    ? "bg-blue-600 text-white scale-110"
                    : markedForReview[q.question.id]
                    ? "bg-yellow-300 hover:bg-yellow-400"
                    : answers[q.question.id]
                    ? "bg-green-200 hover:bg-green-300"
                    : "bg-gray-200 hover:bg-gray-300"
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          {/* Legend */}
          <div className="space-y-2 text-xs border-t pt-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-200 rounded"></div>
              <span className="text-gray-600">Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-300 rounded"></div>
              <span className="text-gray-600">Marked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-200 rounded"></div>
              <span className="text-gray-600">Not Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-600 rounded"></div>
              <span className="text-gray-600">Current</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
