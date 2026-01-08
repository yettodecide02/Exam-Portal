import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authAPI = {
  register: (rollNo, password, name, role) =>
    api.post("/auth/register", { rollNo, password, name, role }),
  login: (rollNo, password) => api.post("/auth/login", { rollNo, password }),
  getProfile: () => api.get("/auth/profile"),
};

// Admin APIs
export const adminAPI = {
  // Student management
  createStudent: (rollNo, password, name) =>
    api.post("/admin/students", { rollNo, password, name }),
  getStudents: () => api.get("/admin/students"),
  getStudent: (id) => api.get(`/admin/students/${id}`),
  updateStudent: (id, data) => api.put(`/admin/students/${id}`, data),
  deleteStudent: (id) => api.delete(`/admin/students/${id}`),

  // Reports
  getExamReport: (examId) => api.get(`/admin/exams/${examId}/report`),
  downloadExamReport: (examId) =>
    api.get(`/admin/exams/${examId}/report/excel`, {
      responseType: "blob",
    }),
};

// Questions APIs
export const questionsAPI = {
  create: (data) => api.post("/questions", data),
  getAll: () => api.get("/questions"),
  getOne: (id) => api.get(`/questions/${id}`),
  update: (id, data) => api.put(`/questions/${id}`, data),
  delete: (id) => api.delete(`/questions/${id}`),
};

// Exams APIs
export const examsAPI = {
  create: (data) => api.post("/exams", data),
  getAll: () => api.get("/exams/admin/all"),
  getPublished: () => api.get("/exams"),
  getOne: (id) => api.get(`/exams/${id}`),
  update: (id, data) => api.put(`/exams/${id}`, data),
  addQuestions: (id, questionIds) =>
    api.post(`/exams/${id}/questions`, { questionIds }),
  publish: (id) => api.patch(`/exams/${id}/publish`),
  close: (id) => api.patch(`/exams/${id}/close`),
};

// Submissions APIs
export const submissionsAPI = {
  startExam: (examId) => api.post(`/submissions/start/${examId}`),
  submitAnswer: (submissionId, questionId, selectedAnswer) =>
    api.post(`/submissions/${submissionId}/answer`, {
      questionId,
      selectedAnswer,
    }),
  submitExam: (submissionId) => api.post(`/submissions/${submissionId}/submit`),
  getSubmission: (submissionId) => api.get(`/submissions/${submissionId}`),
  getResult: (submissionId) => api.get(`/submissions/${submissionId}/result`),
  getMySubmissions: () => api.get(`/submissions/student/my-submissions`),
  getExamSubmissions: (examId) => api.get(`/submissions/exam/${examId}`),
};

// Exam Answer Keys APIs
export const examKeysAPI = {
  createOrUpdate: (examId, base64Pdf) =>
    api.post(`/examkeys/${examId}`, {
      data: base64Pdf,
    }),

  getByExam: (examId) =>
    api.get(`/examkeys/${examId}`, {
      responseType: "blob",
    }),

  delete: (keyId) => api.delete(`/examkeys/${keyId}`),
};
