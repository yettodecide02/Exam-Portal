import React, { useState, useEffect } from "react";
import { examsAPI, submissionsAPI, examKeysAPI } from "../../api";
import {
  Loader,
  AlertCircle,
  Clock,
  CheckCircle,
  Lock,
  Download,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
  const [exams, setExams] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(new Date());
  const [downloadingId, setDownloadingId] = useState(null);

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
      (sub) => sub.examId === examId && sub.submitted,
    );
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const specificStudents = import.meta.env.VITE_STUDENTS;
    const specificExamId = import.meta.env.VITE_EXAMID;
    
    if (specificExamId && examId !== specificExamId) {
      if (specificStudents && !specificStudents.includes(user.rollNo)) {
        alert("You are not authorized to take this exam.");
        return;
      }
    }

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

  const handleDownloadKey = async (examId, title) => {
    try {
      setDownloadingId(examId);

      const res = await examKeysAPI.getByExam(examId); // responseType: blob

      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" }),
      );

      const a = document.createElement("a");
      a.href = url;
      a.download = `${title}-answer-key.pdf`;
      a.click();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to download answer key");
    } finally {
      setDownloadingId(null);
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
        <h1 className="text-3xl font-bold text-gray-800">Available Exams</h1>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
            <AlertCircle className="text-red-600" size={20} />
            <p className="text-red-600">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {exams.map((exam) => {
            const access = getExamStatus(exam);
            const StatusIcon = access.Icon;

            const alreadyTaken = submissions.some(
              (sub) => sub.examId === exam.id && sub.submitted,
            );

            const canStart = access.status === "available" && !alreadyTaken;

            return (
              <div
                key={exam.id}
                className={`border rounded-xl p-6 shadow-md ${
                  statusColors[access.status]
                }`}
              >
                <h3 className="text-xl font-bold">{exam.title}</h3>

                <div className="text-sm text-gray-600 mt-2 space-y-1">
                  <p>⏱ {exam.totalDuration} min</p>
                  <p>📋 {exam._count.examQuestions} questions</p>
                </div>

                <div className="flex items-center gap-2 mt-3 text-sm">
                  <StatusIcon size={16} />
                  {access.label}
                </div>

                {/* START EXAM */}
                <button
                  onClick={() => handleStartExam(exam.id)}
                  disabled={!canStart}
                  className={`w-full mt-4 py-2 rounded-lg text-white ${
                    buttonColors[access.status]
                  }`}
                >
                  {alreadyTaken ? "Completed" : "Start Exam"}
                </button>

                {exam.hasAnswerKey && access.status === "expired" && (
                  <button
                    onClick={() => handleDownloadKey(exam.id, exam.title)}
                    disabled={downloadingId === exam.id}
                    className="w-full mt-2 flex justify-center gap-2 items-center py-2 rounded-lg text-sm bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    {downloadingId === exam.id ? (
                      <Loader size={16} className="animate-spin" />
                    ) : (
                      <Download size={16} />
                    )}
                    Download Answer Key
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
