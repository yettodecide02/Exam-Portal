import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";

// Student Pages
import StudentDashboard from "./pages/student/StudentDashboard";
import TakeExam from "./pages/student/TakeExam";
import ResultPage from "./pages/student/ResultPage";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ExamsList from "./pages/admin/ExamsList";
import CreateExam from "./pages/admin/CreateExam";
import EditExam from "./pages/admin/EditExam";
import ExamDetail from "./pages/admin/ExamDetail";
import QuestionManagement from "./pages/admin/QuestionManagement";
import CreateQuestion from "./pages/admin/CreateQuestion";
import EditQuestion from "./pages/admin/EditQuestion";
import StudentManagement from "./pages/admin/StudentManagement";
import StudentDetail from "./pages/admin/StudentDetail";
import ExamReports from "./pages/admin/ExamReports";

// Layouts
import Navbar from "./components/Navbar";
import AdminNav from "./components/AdminNav";

function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) return <Navigate to="/login" />;

  if (requiredRole && user.role !== requiredRole) {
    return (
      <Navigate to={user.role === "ADMIN" ? "/admin" : "/student/dashboard"} />
    );
  }

  return children;
}

// Layout Wrappers
function StudentLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}

function AdminLayout({ children }) {
  return (
    <div className="min-h-screen">
      <AdminNav />
      <main className="flex-1 p-6 bg-gray-50">{children}</main>
    </div>
  );
}

export default function App() {
  // Route Definitions
  const studentRoutes = [
    { path: "/student/dashboard", element: <StudentDashboard /> },
    { path: "/student/exam/:examId/:submissionId", element: <TakeExam /> },
    { path: "/student/result/:submissionId", element: <ResultPage /> },
  ];

  const adminRoutes = [
    { path: "/admin", element: <AdminDashboard /> },
    { path: "/admin/dashboard", element: <AdminDashboard /> },
    { path: "/admin/exams", element: <ExamsList /> },
    { path: "/admin/exams/create", element: <CreateExam /> },
    { path: "/admin/exams/:id/edit", element: <EditExam /> },
    { path: "/admin/exams/:id", element: <ExamDetail /> },
    { path: "/admin/questions", element: <QuestionManagement /> },
    { path: "/admin/questions/create", element: <CreateQuestion /> },
    { path: "/admin/questions/:id/edit", element: <EditQuestion /> },
    { path: "/admin/students", element: <StudentManagement /> },
    { path: "/admin/students/:id", element: <StudentDetail /> },
    { path: "/admin/reports", element: <ExamReports /> },
    { path: "/admin/exams/:examId/report", element: <ExamReports /> },
  ];

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        {studentRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute requiredRole="STUDENT">
                <StudentLayout>{route.element}</StudentLayout>
              </ProtectedRoute>
            }
          />
        ))}

        {/* Admin Routes */}
        {adminRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminLayout>{route.element}</AdminLayout>
              </ProtectedRoute>
            }
          />
        ))}

        {/* 404 Fallback */}
        <Route
          path="*"
          element={<div className="p-6 text-center">Page Not Found</div>}
        />
      </Routes>
      <Analytics />
    </BrowserRouter>
  );
}
