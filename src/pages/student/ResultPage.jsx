import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { submissionsAPI } from "../../api";
import { Loader, AlertCircle, CheckCircle, XCircle } from "lucide-react";

export default function ResultPage() {
  const { submissionId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [result, setResult] = useState(location.state?.result || null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(!result);
  const [error, setError] = useState("");
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (!result) fetchResult();
    else fetchSubmission();
    if (location.state?.autoSubmitted)
      alert("Time expired! Exam auto-submitted.");
  }, [result]);

  const fetchResult = async () => {
    try {
      const res = await submissionsAPI.getResult(parseInt(submissionId));
      setResult(res.data.result);
      fetchSubmission();
    } catch {
      setError("Failed to fetch result");
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmission = async () => {
    try {
      const res = await submissionsAPI.getSubmission(parseInt(submissionId));
      setSubmission(res.data.submission);
      console.log(res.data.submission);
    } catch {
      console.error("Failed to fetch submission details");
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader size={32} className="animate-spin text-gray-400" />
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white shadow-lg rounded-lg p-8 text-center max-w-md">
          <AlertCircle className="text-red-600 mx-auto mb-4" size={48} />
          <p className="text-red-600 mb-6">{error}</p>
          <button
            onClick={() => navigate("/student/dashboard")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );

  const percentage = result?.percentage || 0;

  let resultColor = "bg-red-100 text-red-800";
  let icon = <XCircle size={32} />;
  let message = "Needs Improvement";

  if (percentage >= 80) {
    resultColor = "bg-green-100 text-green-800";
    icon = <CheckCircle size={32} />;
    message = "Excellent!";
  } else if (percentage >= 60) {
    resultColor = "bg-yellow-100 text-yellow-800";
    icon = <CheckCircle size={32} />;
    message = "Good!";
  } else if (percentage >= 40) {
    resultColor = "bg-orange-100 text-orange-800";
    icon = <XCircle size={32} />;
    message = "Average";
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Result Card */}
        <div className="bg-white shadow-lg rounded-xl p-8 text-center">
          <div
            className={`inline-flex items-center gap-3 px-6 py-3 rounded-full mb-4 ${resultColor} font-semibold`}
          >
            {icon} <span className="text-lg">{message}</span>
          </div>

          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            {result?.obtainedMarks}/{result?.totalMarks}
          </h1>
          <p className="text-gray-600 mb-6 text-lg">
            You scored {Number(percentage).toFixed(2)}%
          </p>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden mb-6">
            <div
              className="h-4 bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-1000"
              style={{ width: `${percentage}%` }}
            />
          </div>

          {/* Score Cards */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-green-50 rounded-lg p-4 shadow flex flex-col items-center">
              <p className="text-green-800 font-bold text-2xl">
                {result?.correctAnswers}
              </p>
              <p className="text-green-600 text-sm">Correct Answers</p>
            </div>
            <div className="bg-red-50 rounded-lg p-4 shadow flex flex-col items-center">
              <p className="text-red-800 font-bold text-2xl">
                {result?.totalQuestions - result?.correctAnswers}
              </p>
              <p className="text-red-600 text-sm">Incorrect Answers</p>
            </div>
          </div>

          {/* <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-blue-600 font-medium hover:text-blue-800 transition"
          >
            {showDetails ? "Hide Answer Details ▼" : "Show Answer Details ▶"}
          </button> */}
        </div>

        {/* Detailed Answers */}
        {/* {showDetails && submission && (
          <div className="bg-white shadow-lg rounded-xl p-6 space-y-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Answer Details
            </h2>

            {submission.exam.examQuestions.map((eq, idx) => {
              const studentAnswer = submission.answers.find(
                (a) => a.questionId === eq.question.id
              );
              const isCorrect =
                studentAnswer?.selectedAnswer?.toLowerCase() ===
                eq.question.correctAnswer?.toLowerCase();

              // Get order for student answer (only for MCQ)
              let studentAnswerOrder = null;
              if (eq.question.questionType === "MCQ") {
                const studentAnswerOption = eq.question.options?.find(
                  (opt) =>
                    (opt.optionText || opt.optionImage) ===
                    studentAnswer?.selectedAnswer
                );
                studentAnswerOrder = studentAnswerOption
                  ? String.fromCharCode(64 + studentAnswerOption.order)
                  : null;
              }

              // Get order for correct answer (only for MCQ)
              let correctAnswerOrder = null;
              if (eq.question.questionType === "MCQ") {
                const correctAnswerOption = eq.question.options?.find(
                  (opt) =>
                    (opt.optionText || opt.optionImage) ===
                    eq.question.correctAnswer
                );
                correctAnswerOrder = correctAnswerOption
                  ? String.fromCharCode(64 + correctAnswerOption.order)
                  : null;
              }

              return (
                <div
                  key={eq.id}
                  className={`border-2 rounded-lg p-4 ${
                    isCorrect
                      ? "border-green-300 bg-green-50"
                      : "border-red-300 bg-red-50"
                  }`}
                >
                  <p className="font-semibold text-gray-800 mb-2">
                    Q{idx + 1}. {eq.question.questionText}
                  </p>

                  {eq.question.questionImage && (
                    <img
                      src={eq.question.questionImage}
                      alt="Question"
                      className="max-w-xs rounded-lg border border-gray-300 mb-3"
                    />
                  )}

                  <div className="text-sm space-y-3">
                    <div>
                      <p className="font-medium mb-2">Your Answer:</p>
                      {studentAnswer?.selectedAnswer ? (
                        eq.question.questionType === "MCQ" &&
                        (studentAnswer.selectedAnswer.startsWith(
                          "data:image/"
                        ) ||
                          studentAnswer.selectedAnswer.startsWith(
                            "data/image"
                          )) ? (
                          <div>
                            <img
                              src={studentAnswer.selectedAnswer}
                              alt="Your Answer"
                              className={`max-w-xs rounded-lg border-2 ${
                                isCorrect
                                  ? "border-green-400"
                                  : "border-red-400"
                              }`}
                            />
                            {studentAnswerOrder && (
                              <p
                                className={`mt-2 font-medium ${
                                  isCorrect ? "text-green-700" : "text-red-700"
                                }`}
                              >
                                Option {studentAnswerOrder}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span
                            className={
                              isCorrect
                                ? "text-green-700 font-medium"
                                : "text-red-700 font-medium"
                            }
                          >
                            {studentAnswerOrder && (
                              <span>{studentAnswerOrder}. </span>
                            )}
                            {studentAnswer.selectedAnswer}
                          </span>
                        )
                      ) : (
                        <span className="text-gray-500 italic">
                          Not Answered
                        </span>
                      )}
                    </div>
                    {!isCorrect && (
                      <div>
                        <p className="font-medium mb-2">Correct Answer:</p>
                        {eq.question.questionType === "MCQ" &&
                        eq.question.correctAnswer?.startsWith("data:image/") ? (
                          <div>
                            <img
                              src={eq.question.correctAnswer}
                              alt="Correct Answer"
                              className="max-w-xs rounded-lg border-2 border-green-400"
                            />
                            {correctAnswerOrder && (
                              <p className="mt-2 font-medium text-green-700">
                                Option {correctAnswerOrder}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-green-700 font-medium">
                            {correctAnswerOrder && (
                              <span>{correctAnswerOrder}. </span>
                            )}
                            {eq.question.correctAnswer}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )} */}

        {/* Back Button */}
        <div className="text-center">
          <button
            onClick={() => navigate("/student/dashboard")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-lg font-medium transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
