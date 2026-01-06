import React, { useState, useEffect } from "react";
import { examsAPI, submissionsAPI } from "../../api";
import { Loader, AlertCircle, Clock, CheckCircle, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    fetchExams();
    fetchSubmissions();
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date) => new Date(date).toLocaleString();

  const fetchExams = async () => {
    try {
      const res = await examsAPI.getPublished();
      setExams(res.data.exams || []);
    } catch {
      setError("Failed to fetch exams");
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const res = await submissionsAPI.getMySubmissions();
      setSubmissions(res.data.submissions || []);
    } catch {
      console.error("Failed to fetch submissions");
    }
  };

  const handleStartExam = async (examId) => {
    const alreadySubmitted = submissions.some(
      (sub) => sub.examId === examId && sub.submitted
    );

    if (alreadySubmitted) {
      alert("You have already completed this exam.");
      return;
    }

    try {
      const res = await submissionsAPI.startExam(examId);
      navigate(`/student/exam/${examId}/${res.data.submission.id}`);
    } catch (err) {
      alert(err.response?.data?.error || "Failed to start exam");
    }
  };

  const getExamStatus = (exam) => {
    const scheduled = exam.scheduledTime ? new Date(exam.scheduledTime) : null;
    const closeTime = scheduled
      ? new Date(scheduled.getTime() + exam.totalDuration * 60000)
      : null;

    if (scheduled && now < scheduled) {
      const diff = scheduled - now;
      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      return {
        status: "upcoming",
        label: `Opens in ${minutes}:${seconds.toString().padStart(2, "0")}`,
        Icon: Clock,
      };
    }
    if (scheduled && now > closeTime)
      return { status: "expired", label: "Exam Closed", Icon: Lock };
    return { status: "available", label: "Available Now", Icon: CheckCircle };
  };

  const statusColors = {
    available: "bg-green-50 border-green-200",
    upcoming: "bg-yellow-50 border-yellow-200",
    expired: "bg-red-50 border-red-200",
  };

  const buttonColors = {
    available: "bg-blue-600 hover:bg-blue-700",
    upcoming: "bg-gray-400 cursor-not-allowed",
    expired: "bg-gray-400 cursor-not-allowed",
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader size={32} className="animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Available Exams</h1>
          <p className="text-gray-600 mt-2">Select an exam to get started</p>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {exams.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">No exams available at the moment</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.map((exam) => {
              const access = getExamStatus(exam);
              const StatusIcon = access.Icon;
              const alreadyTaken = submissions.some(
                (sub) => sub.examId === exam.id && sub.submitted
              );
              const cardStatus = alreadyTaken ? "expired" : access.status;
              const canStart = access.status === "available" && !alreadyTaken;

              return (
                <div
                  key={exam.id}
                  className={`border rounded-xl p-6 shadow-md hover:shadow-lg transition ${statusColors[cardStatus]}`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-800">
                      {exam.title}
                    </h3>
                    {alreadyTaken && (
                      <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                        Completed
                      </span>
                    )}
                  </div>

                  <div className="text-gray-600 text-sm space-y-2 mt-2">
                    <p>⏱ Duration: {exam.totalDuration} min</p>
                    <p>📋 Questions: {exam._count.examQuestions}</p>
                    {exam.scheduledTime && (
                      <div className="mt-3 p-2 bg-white rounded border border-gray-300 text-xs">
                        Scheduled: {formatDate(exam.scheduledTime)}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-4 p-2 rounded-lg bg-white border border-gray-300">
                    <StatusIcon size={18} className="text-gray-600" />
                    <span className="text-gray-700 text-sm font-medium">
                      {access.label}
                    </span>
                  </div>

                  <button
                    onClick={() => handleStartExam(exam.id)}
                    disabled={!canStart}
                    className={`w-full mt-4 text-white font-medium py-2 rounded-lg transition ${buttonColors[cardStatus]}`}
                  >
                    {alreadyTaken
                      ? "Already Completed"
                      : canStart
                      ? "Start Exam"
                      : "Not Available"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
