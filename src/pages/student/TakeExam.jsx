import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { examsAPI, submissionsAPI } from "../../api";
import { Loader, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import ExamTimer from "../../components/ExamTimer.jsx";

export default function TakeExam() {
  const { examId, submissionId } = useParams();
  const [exam, setExam] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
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
      const res = await submissionsAPI.getSubmission(parseInt(submissionId));
      const submission = res.data.submission;

      // Load existing answers into state
      const existingAnswers = {};
      submission.answers.forEach((answer) => {
        existingAnswers[answer.questionId] = answer.selectedAnswer;
      });
      setAnswers(existingAnswers);
    } catch {
      console.error("Failed to fetch existing answers");
    }
  };

  const handleAnswerChange = (value) => {
    const questionId = exam.examQuestions[currentQuestionIndex].question.id;
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const saveAnswer = async (questionId) => {
    if (!answers[questionId]) return;
    try {
      await submissionsAPI.submitAnswer(
        parseInt(submissionId),
        questionId,
        answers[questionId]
      );
    } catch {
      console.error("Failed to save answer");
    }
  };

  const handleSubmitExam = async () => {
    if (!window.confirm("Are you sure you want to submit the exam?")) return;
    setSubmitting(true);
    try {
      const res = await submissionsAPI.submitExam(parseInt(submissionId));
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
      // Save the current question's answer before submitting
      const currentQuestion =
        exam?.examQuestions[currentQuestionIndex]?.question;
      if (currentQuestion && answers[currentQuestion.id]) {
        await submissionsAPI.submitAnswer(
          parseInt(submissionId),
          currentQuestion.id,
          answers[currentQuestion.id]
        );
      }

      // Then submit the exam
      const res = await submissionsAPI.submitExam(parseInt(submissionId));
      navigate(`/student/result/${submissionId}`, {
        state: { result: res.data.result, autoSubmitted: true },
        replace: true,
      });
    } catch {
      alert("Failed to auto-submit exam");
    }
  }, [submissionId, navigate, exam, currentQuestionIndex, answers]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader size={32} className="animate-spin text-gray-400" />
      </div>
    );

  if (error || !exam)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="bg-white p-6 rounded-lg shadow-md max-w-md text-center">
          <AlertCircle size={48} className="text-red-600 mx-auto mb-4" />
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );

  const question = exam.examQuestions[currentQuestionIndex].question;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{exam.title}</h1>
            <p className="text-gray-600 text-sm">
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
        {/* Main Question Card */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-md p-6">
          <p className="text-lg font-semibold text-gray-800 mb-4">
            {question.questionText}
          </p>
          {question.questionImage && (
            <img
              src={question.questionImage}
              alt="Question"
              className="max-w-lg rounded-lg border border-gray-300 mb-4"
            />
          )}

          <div className="space-y-3">
            {question.questionType === "MCQ" ? (
              question.options.map((option) => (
                <label
                  key={option.id}
                  className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition ${
                    answers[question.id] ===
                    (option.optionText || option.optionImage)
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-300 bg-white hover:border-blue-300"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${question.id}`}
                    value={option.optionText || option.optionImage}
                    checked={
                      answers[question.id] ===
                      (option.optionText || option.optionImage)
                    }
                    onChange={(e) => handleAnswerChange(e.target.value)}
                    className="mt-1"
                  />
                  <div className="ml-3 flex-1">
                    {option.optionText && (
                      <p className="text-gray-800 font-medium">
                        {option.optionText}
                      </p>
                    )}
                    {option.optionImage && (
                      <img
                        src={option.optionImage}
                        alt="Option"
                        className="max-w-sm rounded border border-gray-300 mt-2"
                      />
                    )}
                  </div>
                </label>
              ))
            ) : question.questionType === "FILL_IN_THE_BLANKS" ? (
              <input
                type="text"
                placeholder="Enter your answer here..."
                value={answers[question.id] || ""}
                onChange={(e) => handleAnswerChange(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200 transition"
              />
            ) : null}
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-6 gap-4">
            <button
              onClick={() => {
                saveAnswer(question.id);
                if (currentQuestionIndex > 0)
                  setCurrentQuestionIndex(currentQuestionIndex - 1);
              }}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 text-gray-800 rounded-lg font-medium transition"
            >
              <ChevronLeft size={20} /> Previous
            </button>

            {currentQuestionIndex === exam.examQuestions.length - 1 ? (
              <button
                onClick={() => {
                  saveAnswer(question.id);
                  handleSubmitExam();
                }}
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition"
              >
                {submitting && <Loader size={18} className="animate-spin" />}
                {submitting ? "Submitting..." : "Submit Exam"}
              </button>
            ) : (
              <button
                onClick={() => {
                  saveAnswer(question.id);
                  if (currentQuestionIndex < exam.examQuestions.length - 1)
                    setCurrentQuestionIndex(currentQuestionIndex + 1);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
              >
                Next <ChevronRight size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-md p-4 sticky top-32">
            <h3 className="font-bold text-gray-800 mb-3">Questions</h3>
            <div className="grid grid-cols-4 gap-2 max-h-[500px] overflow-y-auto">
              {exam.examQuestions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => {
                    saveAnswer(question.id);
                    setCurrentQuestionIndex(idx);
                  }}
                  className={`w-10 h-10 flex items-center justify-center text-sm font-medium rounded transition ${
                    idx === currentQuestionIndex
                      ? "bg-blue-600 text-white"
                      : answers[q.question.id] !== undefined
                      ? "bg-green-100 text-green-800 hover:bg-green-200"
                      : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
