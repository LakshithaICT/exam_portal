const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  (typeof window === "undefined"
    ? "http://localhost:8000/api"
    : "/api");

let authToken: string | null = null;

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || error.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  setToken: (token: string | null) => {
    authToken = token;
  },

  // Auth
  login: (username: string, password: string) =>
    request<{ user: any; token: string }>("/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  // Student Auth
  studentLogin: (studentId: string, password: string) =>
    request<{ student: any; token: string }>("/student/login", {
      method: "POST",
      body: JSON.stringify({ student_id: studentId, password }),
    }),

  // Dashboard
  getDashboard: () => request<any>("/dashboard"),

  // Students
  getStudents: () => request<any[]>("/students"),
  getStudent: (id: string) => request<any>(`/students/${id}`),
  createStudent: (data: any) =>
    request<any>("/students", { method: "POST", body: JSON.stringify(data) }),
  updateStudent: (id: string, changes: any) =>
    request<any>(`/students/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),
  deleteStudent: (id: string) =>
    request<any>(`/students/${id}`, { method: "DELETE" }),
  bulkUpdateStudents: (ids: string[], changes: any) =>
    request<any>("/students/bulk-update", {
      method: "POST",
      body: JSON.stringify({ ids, changes }),
    }),

  // Questions
  getQuestions: () => request<any[]>("/questions"),
  getQuestion: (id: string) => request<any>(`/questions/${id}`),
  createQuestion: (data: any) =>
    request<any>("/questions", { method: "POST", body: JSON.stringify(data) }),
  updateQuestion: (id: string, changes: any) =>
    request<any>(`/questions/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),
  deleteQuestion: (id: string) =>
    request<any>(`/questions/${id}`, { method: "DELETE" }),
  bulkDeleteQuestions: (ids: string[]) =>
    request<any>("/questions/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ ids }),
    }),
  bulkImportQuestions: (questions: any[]) =>
    request<any>("/questions/bulk-import", {
      method: "POST",
      body: JSON.stringify({ questions }),
    }),

  // Schedules
  getSchedules: () => request<any[]>("/schedules"),
  createSchedule: (data: any) =>
    request<any>("/schedules", { method: "POST", body: JSON.stringify(data) }),
  updateSchedule: (id: string, changes: any) =>
    request<any>(`/schedules/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),
  deleteSchedule: (id: string) =>
    request<any>(`/schedules/${id}`, { method: "DELETE" }),

  // Sessions
  getSessions: () => request<any[]>("/sessions"),
  updateSession: (id: string, changes: any) =>
    request<any>(`/sessions/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),

  // Templates
  getTemplates: () => request<any[]>("/templates"),
  createTemplate: (data: any) =>
    request<any>("/templates", { method: "POST", body: JSON.stringify(data) }),
  updateTemplate: (id: string, changes: any) =>
    request<any>(`/templates/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),
  deleteTemplate: (id: string) =>
    request<any>(`/templates/${id}`, { method: "DELETE" }),

  // Certifications
  getCertifications: () => request<any[]>("/certifications"),
  createCertification: (data: any) =>
    request<any>("/certifications", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateCertification: (id: string, changes: any) =>
    request<any>(`/certifications/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),
  deleteCertification: (id: string) =>
    request<any>(`/certifications/${id}`, { method: "DELETE" }),
  getAwardedCerts: () => request<any[]>("/awarded-certifications"),
  awardCertification: (data: any) =>
    request<any>("/awarded-certifications", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  revokeCertification: (id: string) =>
    request<any>(`/awarded-certifications/${id}`, { method: "DELETE" }),

  // Admin Users
  getAdminUsers: () => request<any[]>("/admin-users"),
  createAdminUser: (data: any) =>
    request<any>("/admin-users", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateAdminUser: (id: string, changes: any) =>
    request<any>(`/admin-users/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),
  deleteAdminUser: (id: string) =>
    request<any>(`/admin-users/${id}`, { method: "DELETE" }),

  // Time Policies
  getTimePolicies: () => request<any[]>("/time-policies"),
  createTimePolicy: (data: any) =>
    request<any>("/time-policies", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateTimePolicy: (id: string, changes: any) =>
    request<any>(`/time-policies/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),
  deleteTimePolicy: (id: string) =>
    request<any>(`/time-policies/${id}`, { method: "DELETE" }),

  // System Settings
  getSystemSettings: () => request<any>("/settings"),
  updateSystemSettings: (changes: any) =>
    request<any>("/settings", {
      method: "PUT",
      body: JSON.stringify(changes),
    }),

  // Proctor Flags
  getProctorFlags: () => request<any[]>("/proctor-flags"),
  dismissFlag: (id: string) =>
    request<any>(`/proctor-flags/${id}/dismiss`, { method: "PUT" }),

  // Question Analytics
  getQuestionAnalytics: () => request<any[]>("/question-analytics"),

  // Exam Results
  getExamResults: () => request<any[]>("/exam-results"),
  getExamResult: (id: string) => request<any>(`/exam-results/${id}`),

  // Audit Log
  getAuditLog: () => request<any[]>("/audit-log"),
  addAuditLog: (entry: any) =>
    request<any>("/audit-log", {
      method: "POST",
      body: JSON.stringify(entry),
    }),

  // Proctor
  proctorLogin: (username: string, password: string) =>
    request<{ user: any; token: string }>("/proctor/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  getProctorAssignments: (proctorId?: string) =>
    request<any[]>(`/proctor/assignments${proctorId ? `?proctor_id=${proctorId}` : ""}`),
  createProctorAssignment: (data: any) =>
    request<any>("/proctor/assignments", { method: "POST", body: JSON.stringify(data) }),
  updateProctorAssignment: (id: string, data: any) =>
    request<any>(`/proctor/assignments/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  getStudentTabs: (studentId: string) =>
    request<any[]>(`/proctor/tabs/${studentId}`),
  reportStudentTab: (data: any) =>
    request<any>("/proctor/tabs", { method: "POST", body: JSON.stringify(data) }),
  studentHeartbeat: (data: any) =>
    request<any>("/proctor/heartbeat", { method: "POST", body: JSON.stringify(data) }),
  getStudentHeartbeat: (studentId: string) =>
    request<any>(`/proctor/heartbeat/${studentId}`),
  sendCameraFrame: (studentId: string, frame: string) =>
    request<any>("/proctor/camera-frame", {
      method: "POST",
      body: JSON.stringify({ student_id: studentId, frame }),
    }),
  getCameraFrame: (studentId: string) =>
    request<any>(`/proctor/camera-frame/${studentId}`),

  // WebRTC Signaling
  webrtcOffer: (studentId: string, offer: any) =>
    request<any>("/proctor/webrtc/offer", {
      method: "POST",
      body: JSON.stringify({ student_id: studentId, offer }),
    }),
  webrtcGetOffer: (studentId: string) =>
    request<any>(`/proctor/webrtc/offer/${studentId}`),
  webrtcAnswer: (studentId: string, answer: any) =>
    request<any>("/proctor/webrtc/answer", {
      method: "POST",
      body: JSON.stringify({ student_id: studentId, answer }),
    }),
  webrtcGetAnswer: (studentId: string) =>
    request<any>(`/proctor/webrtc/answer/${studentId}`),
  webrtcIceCandidate: (studentId: string, candidate: any, role: string) =>
    request<any>("/proctor/webrtc/ice-candidate", {
      method: "POST",
      body: JSON.stringify({ student_id: studentId, candidate, role }),
    }),
  webrtcGetIceCandidates: (studentId: string, role: string) =>
    request<any[]>(`/proctor/webrtc/ice-candidates/${studentId}/${role}`),
};
