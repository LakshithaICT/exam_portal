"use client";

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";
import { api } from "./api";
import {
  students as seedStudents,
  examResults as seedResults,
  quizQuestions as seedQuestions,
  initialSchedules,
  initialSessions,
  initialTemplates,
  initialCertifications,
  initialAwardedCerts,
  initialAdminUsers,
  initialTimePolicies,
  defaultSystemSettings,
  initialProctorFlags,
  initialQuestionAnalytics,
  type Student,
  type ExamResultRecord,
  type QuizQuestion,
  type ExamSchedule,
  type ExamSession,
  type ExamTemplate,
  type Certification,
  type AwardedCertification,
  type AdminPermission,
  type TimePolicy,
  type SystemSettings,
  type ProctorFlag,
  type QuestionAnalytics,
} from "@/data/admin/adminData";

export type AdminPage =
  | "dashboard"
  | "students"
  | "questions"
  | "schedules"
  | "sessions"
  | "analytics"
  | "answer-sheets"
  | "proctoring"
  | "templates"
  | "question-analytics"
  | "certifications"
  | "admin-users"
  | "audit-log"
  | "time-policies"
  | "settings"
  | "bulk-import";

export interface AdminUser {
  username: string;
  role: "super-admin" | "proctor" | "content-editor" | "read-only";
  name: string;
  permissions: string[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: number;
  action: string;
  target: string;
  details: string;
  adminName: string;
}

export interface AdminState {
  user: AdminUser | null;
  students: Student[];
  examResults: ExamResultRecord[];
  quizQuestions: QuizQuestion[];
  schedules: ExamSchedule[];
  sessions: ExamSession[];
  templates: ExamTemplate[];
  certifications: Certification[];
  awardedCerts: AwardedCertification[];
  adminUsers: AdminPermission[];
  timePolicies: TimePolicy[];
  systemSettings: SystemSettings;
  proctorFlags: ProctorFlag[];
  questionAnalytics: QuestionAnalytics[];
  auditLog: AuditLogEntry[];
  selectedStudentIds: string[];
  selectedQuestionIds: string[];
  selectedScheduleIds: string[];
  pageSize: number;
  apiMode: boolean;
  loading: boolean;
}

type AdminAction =
  | { type: "LOGIN"; user: AdminUser }
  | { type: "LOGOUT" }
  | { type: "UPDATE_STUDENT"; id: string; changes: Partial<Student> }
  | { type: "REMOVE_STUDENT"; id: string }
  | { type: "ADD_STUDENT"; student: Student }
  | { type: "TOGGLE_SELECT_STUDENT"; id: string }
  | { type: "SELECT_ALL_STUDENTS"; ids: string[] }
  | { type: "CLEAR_SELECT_STUDENTS" }
  | { type: "ADD_QUESTION"; question: QuizQuestion }
  | { type: "UPDATE_QUESTION"; id: string; changes: Partial<QuizQuestion> }
  | { type: "REMOVE_QUESTION"; id: string }
  | { type: "ADD_SCHEDULE"; schedule: ExamSchedule }
  | { type: "UPDATE_SCHEDULE"; id: string; changes: Partial<ExamSchedule> }
  | { type: "REMOVE_SCHEDULE"; id: string }
  | { type: "UPDATE_SESSION"; id: string; changes: Partial<ExamSession> }
  | { type: "TOGGLE_SELECT_QUESTION"; id: string }
  | { type: "CLEAR_SELECT_QUESTIONS" }
  | { type: "TOGGLE_SELECT_SCHEDULE"; id: string }
  | { type: "CLEAR_SELECT_SCHEDULES" }
  | { type: "ADD_AUDIT_LOG"; entry: AuditLogEntry }
  | { type: "ADD_TEMPLATE"; template: ExamTemplate }
  | { type: "UPDATE_TEMPLATE"; id: string; changes: Partial<ExamTemplate> }
  | { type: "REMOVE_TEMPLATE"; id: string }
  | { type: "ADD_RESULT"; result: ExamResultRecord }
  | { type: "ADD_CERTIFICATION"; cert: Certification }
  | { type: "UPDATE_CERTIFICATION"; id: string; changes: Partial<Certification> }
  | { type: "REMOVE_CERTIFICATION"; id: string }
  | { type: "AWARD_CERTIFICATION"; award: AwardedCertification }
  | { type: "REVOKE_CERTIFICATION"; id: string }
  | { type: "ADD_ADMIN_USER"; user: AdminPermission }
  | { type: "UPDATE_ADMIN_USER"; id: string; changes: Partial<AdminPermission> }
  | { type: "REMOVE_ADMIN_USER"; id: string }
  | { type: "ADD_TIME_POLICY"; policy: TimePolicy }
  | { type: "UPDATE_TIME_POLICY"; id: string; changes: Partial<TimePolicy> }
  | { type: "REMOVE_TIME_POLICY"; id: string }
  | { type: "UPDATE_SYSTEM_SETTINGS"; changes: Partial<SystemSettings> }
  | { type: "ADD_PROCTOR_FLAG"; flag: ProctorFlag }
  | { type: "DISMISS_PROCTOR_FLAG"; id: string; dismissedBy: string }
  | { type: "UPDATE_QUESTION_ANALYTICS"; id: string; changes: Partial<QuestionAnalytics> }
  | { type: "BULK_ADD_QUESTIONS"; questions: QuizQuestion[] }
  | { type: "UPDATE_RESULT"; id: string; changes: Partial<ExamResultRecord> }
  | { type: "REMOVE_RESULT"; id: string }
  | { type: "SET_API_MODE"; apiMode: boolean }
  | { type: "SET_LOADING"; loading: boolean }
  | { type: "LOAD_STATE"; state: Partial<AdminState> }
  | { type: "LOGIN_API"; user: AdminUser; token: string };

let logCounter = 0;
function nextLogId() {
  logCounter++;
  return `LOG-${Date.now()}-${logCounter}`;
}

function getInitialState(): AdminState {
  return {
    user: null,
    students: seedStudents,
    examResults: seedResults,
    quizQuestions: seedQuestions,
    schedules: initialSchedules,
    sessions: initialSessions,
    templates: initialTemplates,
    certifications: initialCertifications,
    awardedCerts: initialAwardedCerts,
    adminUsers: initialAdminUsers,
    timePolicies: initialTimePolicies,
    systemSettings: defaultSystemSettings,
    proctorFlags: initialProctorFlags,
    questionAnalytics: initialQuestionAnalytics,
    auditLog: [],
    selectedStudentIds: [],
    selectedQuestionIds: [],
    selectedScheduleIds: [],
    pageSize: 10,
    apiMode: false,
    loading: false,
  };
}

function adminReducer(state: AdminState, action: AdminAction): AdminState {
  switch (action.type) {
    case "LOGIN":
      return { ...state, user: action.user };
    case "LOGOUT":
      return { ...state, user: null, selectedStudentIds: [], selectedQuestionIds: [], selectedScheduleIds: [] };
    case "UPDATE_STUDENT": {
      const students = state.students.map((s) =>
        s.id === action.id ? { ...s, ...action.changes } : s
      );
      return { ...state, students };
    }
    case "REMOVE_STUDENT":
      return { ...state, students: state.students.filter((s) => s.id !== action.id) };
    case "ADD_STUDENT":
      return { ...state, students: [...state.students, action.student] };
    case "TOGGLE_SELECT_STUDENT": {
      const ids = state.selectedStudentIds.includes(action.id)
        ? state.selectedStudentIds.filter((id) => id !== action.id)
        : [...state.selectedStudentIds, action.id];
      return { ...state, selectedStudentIds: ids };
    }
    case "SELECT_ALL_STUDENTS":
      return { ...state, selectedStudentIds: action.ids };
    case "CLEAR_SELECT_STUDENTS":
      return { ...state, selectedStudentIds: [] };
    case "ADD_QUESTION":
      return { ...state, quizQuestions: [...state.quizQuestions, action.question] };
    case "UPDATE_QUESTION": {
      const questions = state.quizQuestions.map((q) =>
        q.id === action.id ? { ...q, ...action.changes } : q
      );
      return { ...state, quizQuestions: questions };
    }
    case "REMOVE_QUESTION":
      return { ...state, quizQuestions: state.quizQuestions.filter((q) => q.id !== action.id) };
    case "TOGGLE_SELECT_QUESTION": {
      const ids = state.selectedQuestionIds.includes(action.id)
        ? state.selectedQuestionIds.filter((id) => id !== action.id)
        : [...state.selectedQuestionIds, action.id];
      return { ...state, selectedQuestionIds: ids };
    }
    case "CLEAR_SELECT_QUESTIONS":
      return { ...state, selectedQuestionIds: [] };
    case "ADD_SCHEDULE":
      return { ...state, schedules: [...state.schedules, action.schedule] };
    case "UPDATE_SCHEDULE": {
      const schedules = state.schedules.map((s) =>
        s.id === action.id ? { ...s, ...action.changes } : s
      );
      return { ...state, schedules };
    }
    case "REMOVE_SCHEDULE":
      return { ...state, schedules: state.schedules.filter((s) => s.id !== action.id) };
    case "TOGGLE_SELECT_SCHEDULE": {
      const ids = state.selectedScheduleIds.includes(action.id)
        ? state.selectedScheduleIds.filter((id) => id !== action.id)
        : [...state.selectedScheduleIds, action.id];
      return { ...state, selectedScheduleIds: ids };
    }
    case "CLEAR_SELECT_SCHEDULES":
      return { ...state, selectedScheduleIds: [] };
    case "UPDATE_SESSION": {
      const sessions = state.sessions.map((s) =>
        s.id === action.id ? { ...s, ...action.changes } : s
      );
      return { ...state, sessions };
    }
    case "ADD_AUDIT_LOG":
      return { ...state, auditLog: [action.entry, ...state.auditLog].slice(0, 500) };
    case "ADD_TEMPLATE":
      return { ...state, templates: [...state.templates, action.template] };
    case "UPDATE_TEMPLATE": {
      const templates = state.templates.map((t) =>
        t.id === action.id ? { ...t, ...action.changes } : t
      );
      return { ...state, templates };
    }
    case "REMOVE_TEMPLATE":
      return { ...state, templates: state.templates.filter((t) => t.id !== action.id) };
    case "ADD_RESULT":
      return { ...state, examResults: [...state.examResults, action.result] };
    case "UPDATE_RESULT": {
      const results = state.examResults.map((r) =>
        r.studentId === action.id || (r as any).id === action.id ? { ...r, ...action.changes } : r
      );
      return { ...state, examResults: results };
    }
    case "REMOVE_RESULT":
      return { ...state, examResults: state.examResults.filter((r) => r.studentId !== action.id && (r as any).id !== action.id) };
    case "ADD_CERTIFICATION":
      return { ...state, certifications: [...state.certifications, action.cert] };
    case "UPDATE_CERTIFICATION": {
      const certs = state.certifications.map((c) =>
        c.id === action.id ? { ...c, ...action.changes } : c
      );
      return { ...state, certifications: certs };
    }
    case "REMOVE_CERTIFICATION":
      return { ...state, certifications: state.certifications.filter((c) => c.id !== action.id) };
    case "AWARD_CERTIFICATION":
      return { ...state, awardedCerts: [...state.awardedCerts, action.award] };
    case "REVOKE_CERTIFICATION":
      return { ...state, awardedCerts: state.awardedCerts.filter((a) => a.id !== action.id) };
    case "ADD_ADMIN_USER":
      return { ...state, adminUsers: [...state.adminUsers, action.user] };
    case "UPDATE_ADMIN_USER": {
      const users = state.adminUsers.map((u) =>
        u.id === action.id ? { ...u, ...action.changes } : u
      );
      return { ...state, adminUsers: users };
    }
    case "REMOVE_ADMIN_USER":
      return { ...state, adminUsers: state.adminUsers.filter((u) => u.id !== action.id) };
    case "ADD_TIME_POLICY":
      return { ...state, timePolicies: [...state.timePolicies, action.policy] };
    case "UPDATE_TIME_POLICY": {
      const policies = state.timePolicies.map((p) =>
        p.id === action.id ? { ...p, ...action.changes } : p
      );
      return { ...state, timePolicies: policies };
    }
    case "REMOVE_TIME_POLICY":
      return { ...state, timePolicies: state.timePolicies.filter((p) => p.id !== action.id) };
    case "UPDATE_SYSTEM_SETTINGS":
      return { ...state, systemSettings: { ...state.systemSettings, ...action.changes } };
    case "ADD_PROCTOR_FLAG":
      return { ...state, proctorFlags: [action.flag, ...state.proctorFlags] };
    case "DISMISS_PROCTOR_FLAG": {
      const flags = state.proctorFlags.map((f) =>
        f.id === action.id ? { ...f, dismissed: true, dismissedBy: action.dismissedBy } : f
      );
      return { ...state, proctorFlags: flags };
    }
    case "UPDATE_QUESTION_ANALYTICS": {
      const analytics = state.questionAnalytics.map((a) =>
        a.questionId === action.id ? { ...a, ...action.changes } : a
      );
      return { ...state, questionAnalytics: analytics };
    }
    case "BULK_ADD_QUESTIONS":
      return { ...state, quizQuestions: [...state.quizQuestions, ...action.questions] };
    case "SET_API_MODE":
      return { ...state, apiMode: action.apiMode };
    case "SET_LOADING":
      return { ...state, loading: action.loading };
    case "LOGIN_API":
      return { ...state, user: action.user };
    case "LOAD_STATE":
      return { ...state, ...action.state, loading: false };
    default:
      return state;
  }
}

interface AdminStoreValue {
  state: AdminState;
  login: (username: string, password: string) => boolean;
  setUser: (user: AdminUser, token: string) => void;
  logout: () => void;
  addStudent: (s: Student) => void;
  updateStudent: (id: string, changes: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  toggleSelectStudent: (id: string) => void;
  selectAllStudents: (ids: string[]) => void;
  clearSelectStudents: () => void;
  bulkSuspendStudents: () => void;
  bulkReactivateStudents: () => void;
  bulkDeleteStudents: () => void;
  addQuestion: (q: QuizQuestion) => void;
  updateQuestion: (id: string, changes: Partial<QuizQuestion>) => void;
  deleteQuestion: (id: string) => void;
  toggleSelectQuestion: (id: string) => void;
  clearSelectQuestions: () => void;
  bulkDeleteQuestions: () => void;
  addSchedule: (s: ExamSchedule) => void;
  updateSchedule: (id: string, changes: Partial<ExamSchedule>) => void;
  deleteSchedule: (id: string) => void;
  toggleSelectSchedule: (id: string) => void;
  clearSelectSchedules: () => void;
  updateSession: (id: string, changes: Partial<ExamSession>) => void;
  addTemplate: (t: ExamTemplate) => void;
  updateTemplate: (id: string, changes: Partial<ExamTemplate>) => void;
  deleteTemplate: (id: string) => void;
  addResult: (r: ExamResultRecord) => void;
  updateResult: (id: string, changes: Partial<ExamResultRecord>) => void;
  addCertification: (c: Certification) => void;
  updateCertification: (id: string, changes: Partial<Certification>) => void;
  deleteCertification: (id: string) => void;
  awardCertification: (a: AwardedCertification) => void;
  revokeCertification: (id: string) => void;
  addAdminUser: (u: AdminPermission) => void;
  updateAdminUser: (id: string, changes: Partial<AdminPermission>) => void;
  deleteAdminUser: (id: string) => void;
  addTimePolicy: (p: TimePolicy) => void;
  updateTimePolicy: (id: string, changes: Partial<TimePolicy>) => void;
  deleteTimePolicy: (id: string) => void;
  updateSystemSettings: (changes: Partial<SystemSettings>) => void;
  dismissProctorFlag: (id: string) => void;
  addProctorFlag: (flag: ProctorFlag) => void;
  bulkAddQuestions: (questions: QuizQuestion[]) => void;
  addAuditLog: (entry: Omit<AuditLogEntry, "id" | "timestamp">) => void;
}

const AdminStore = createContext<AdminStoreValue | null>(null);
const DispatchContext = createContext<React.Dispatch<any> | null>(null);

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(adminReducer, null, getInitialState);

  const addAuditLog = useCallback((entry: Omit<AuditLogEntry, "id" | "timestamp">) => {
    const full = { ...entry, id: nextLogId(), timestamp: Date.now() } as AuditLogEntry;
    dispatch({ type: "ADD_AUDIT_LOG", entry: full });
    api.addAuditLog({ action: full.action, target: full.target, details: full.details, user: full.adminName }).catch(() => {});
  }, []);

  const login = useCallback((username: string, password: string): boolean => {
    api.login(username, password)
      .then(async (res) => {
        api.setToken(res.token);
        dispatch({ type: "LOGIN_API", user: res.user, token: res.token });
        await loadAllFromApi(dispatch);
        toast.success(`Welcome, ${res.user.name}`);
      })
      .catch(() => {
        toast.error("Invalid credentials");
      });
    return true;
  }, []);

  const setUser = useCallback(async (user: AdminUser, token: string) => {
    api.setToken(token);
    dispatch({ type: "LOGIN_API", user, token });
    await loadAllFromApi(dispatch);
  }, []);

  const logout = useCallback(() => {
    api.setToken(null);
    dispatch({ type: "LOGOUT" });
  }, []);

  // === STUDENTS ===
  const addStudent = useCallback((s: Student) => {
    dispatch({ type: "ADD_STUDENT", student: s });
    api.createStudent(s).catch(() => toast.error("Failed to save to server"));
    toast.success("Student added");
  }, []);
  const updateStudent = useCallback((id: string, changes: Partial<Student>) => {
    dispatch({ type: "UPDATE_STUDENT", id, changes });
    api.updateStudent(id, changes).catch(() => toast.error("Failed to save to server"));
  }, []);
  const deleteStudent = useCallback((id: string) => {
    dispatch({ type: "REMOVE_STUDENT", id });
    api.deleteStudent(id).catch(() => {});
  }, []);
  const toggleSelectStudent = useCallback((id: string) => dispatch({ type: "TOGGLE_SELECT_STUDENT", id }), []);
  const selectAllStudents = useCallback((ids: string[]) => dispatch({ type: "SELECT_ALL_STUDENTS", ids }), []);
  const clearSelectStudents = useCallback(() => dispatch({ type: "CLEAR_SELECT_STUDENTS" }), []);

  const bulkSuspendStudents = useCallback(() => {
    const ids = state.selectedStudentIds;
    api.bulkUpdateStudents(ids, { status: "suspended" }).catch(() => {});
    ids.forEach((id) => dispatch({ type: "UPDATE_STUDENT", id, changes: { status: "suspended" as const } }));
    toast.error(`${ids.length} student(s) suspended`);
    dispatch({ type: "CLEAR_SELECT_STUDENTS" });
  }, [state.selectedStudentIds]);
  const bulkReactivateStudents = useCallback(() => {
    const ids = state.selectedStudentIds;
    api.bulkUpdateStudents(ids, { status: "active" }).catch(() => {});
    ids.forEach((id) => dispatch({ type: "UPDATE_STUDENT", id, changes: { status: "active" as const } }));
    toast.success(`${ids.length} student(s) reactivated`);
    dispatch({ type: "CLEAR_SELECT_STUDENTS" });
  }, [state.selectedStudentIds]);
  const bulkDeleteStudents = useCallback(() => {
    const ids = state.selectedStudentIds;
    ids.forEach((id) => {
      api.deleteStudent(id).catch(() => {});
      dispatch({ type: "REMOVE_STUDENT", id });
    });
    toast(`${ids.length} student(s) removed`, { icon: "🗑️" });
    dispatch({ type: "CLEAR_SELECT_STUDENTS" });
  }, [state.selectedStudentIds]);

  // === QUESTIONS ===
  const addQuestion = useCallback((q: QuizQuestion) => {
    dispatch({ type: "ADD_QUESTION", question: q });
    api.createQuestion(q).catch(() => toast.error("Failed to save to server"));
    toast.success("Question added");
  }, []);
  const updateQuestion = useCallback((id: string, changes: Partial<QuizQuestion>) => {
    dispatch({ type: "UPDATE_QUESTION", id, changes });
    api.updateQuestion(id, changes).catch(() => {});
    toast.success("Question updated");
  }, []);
  const deleteQuestion = useCallback((id: string) => {
    dispatch({ type: "REMOVE_QUESTION", id });
    api.deleteQuestion(id).catch(() => {});
    toast("Question deleted", { icon: "🗑️" });
  }, []);
  const toggleSelectQuestion = useCallback((id: string) => dispatch({ type: "TOGGLE_SELECT_QUESTION", id }), []);
  const clearSelectQuestions = useCallback(() => dispatch({ type: "CLEAR_SELECT_QUESTIONS" }), []);
  const bulkDeleteQuestions = useCallback(() => {
    const ids = state.selectedQuestionIds;
    api.bulkDeleteQuestions(ids).catch(() => {});
    ids.forEach((id) => dispatch({ type: "REMOVE_QUESTION", id }));
    toast(`${ids.length} question(s) deleted`, { icon: "🗑️" });
    dispatch({ type: "CLEAR_SELECT_QUESTIONS" });
  }, [state.selectedQuestionIds]);

  const bulkAddQuestions = useCallback((questions: QuizQuestion[]) => {
    dispatch({ type: "BULK_ADD_QUESTIONS", questions });
    api.bulkImportQuestions(questions).catch(() => {});
    toast.success(`${questions.length} questions imported`);
  }, []);

  // === SCHEDULES ===
  const addSchedule = useCallback((s: ExamSchedule) => {
    dispatch({ type: "ADD_SCHEDULE", schedule: s });
    api.createSchedule(s).catch(() => {});
    toast.success("Exam scheduled");
  }, []);
  const updateSchedule = useCallback((id: string, changes: Partial<ExamSchedule>) => {
    dispatch({ type: "UPDATE_SCHEDULE", id, changes });
    api.updateSchedule(id, changes).catch(() => {});
    toast.success("Schedule updated");
  }, []);
  const deleteSchedule = useCallback((id: string) => {
    dispatch({ type: "REMOVE_SCHEDULE", id });
    api.deleteSchedule(id).catch(() => {});
    toast("Schedule removed", { icon: "🗑️" });
  }, []);
  const toggleSelectSchedule = useCallback((id: string) => dispatch({ type: "TOGGLE_SELECT_SCHEDULE", id }), []);
  const clearSelectSchedules = useCallback(() => dispatch({ type: "CLEAR_SELECT_SCHEDULES" }), []);

  // === SESSIONS ===
  const updateSession = useCallback((id: string, changes: Partial<ExamSession>) => {
    dispatch({ type: "UPDATE_SESSION", id, changes });
    api.updateSession(id, changes).catch(() => {});
  }, []);

  // === TEMPLATES ===
  const addTemplate = useCallback((t: ExamTemplate) => {
    dispatch({ type: "ADD_TEMPLATE", template: t });
    api.createTemplate(t).catch(() => {});
    toast.success("Template created");
  }, []);
  const updateTemplate = useCallback((id: string, changes: Partial<ExamTemplate>) => {
    dispatch({ type: "UPDATE_TEMPLATE", id, changes });
    api.updateTemplate(id, changes).catch(() => {});
    toast.success("Template updated");
  }, []);
  const deleteTemplate = useCallback((id: string) => {
    dispatch({ type: "REMOVE_TEMPLATE", id });
    api.deleteTemplate(id).catch(() => {});
    toast("Template removed", { icon: "🗑️" });
  }, []);

  // === RESULTS ===
  const addResult = useCallback((r: ExamResultRecord) => {
    dispatch({ type: "ADD_RESULT", result: r });
  }, []);
  const updateResult = useCallback((id: string, changes: Partial<ExamResultRecord>) => {
    dispatch({ type: "UPDATE_RESULT", id, changes });
  }, []);

  // === CERTIFICATIONS ===
  const addCertification = useCallback((c: Certification) => {
    dispatch({ type: "ADD_CERTIFICATION", cert: c });
    api.createCertification(c).catch(() => {});
    toast.success("Certification created");
  }, []);
  const updateCertification = useCallback((id: string, changes: Partial<Certification>) => {
    dispatch({ type: "UPDATE_CERTIFICATION", id, changes });
    api.updateCertification(id, changes).catch(() => {});
    toast.success("Certification updated");
  }, []);
  const deleteCertification = useCallback((id: string) => {
    dispatch({ type: "REMOVE_CERTIFICATION", id });
    api.deleteCertification(id).catch(() => {});
    toast("Certification removed", { icon: "🗑️" });
  }, []);
  const awardCertification = useCallback((a: AwardedCertification) => {
    dispatch({ type: "AWARD_CERTIFICATION", award: a });
    api.awardCertification(a).catch(() => {});
    toast.success(`Certification awarded to ${a.studentName}`);
  }, []);
  const revokeCertification = useCallback((id: string) => {
    dispatch({ type: "REVOKE_CERTIFICATION", id });
    api.revokeCertification(id).catch(() => {});
    toast("Certification revoked", { icon: "⚠️" });
  }, []);

  // === ADMIN USERS ===
  const addAdminUser = useCallback((u: AdminPermission) => {
    dispatch({ type: "ADD_ADMIN_USER", user: u });
    api.createAdminUser(u).catch(() => {});
    toast.success("Admin user created");
  }, []);
  const updateAdminUser = useCallback((id: string, changes: Partial<AdminPermission>) => {
    dispatch({ type: "UPDATE_ADMIN_USER", id, changes });
    api.updateAdminUser(id, changes).catch(() => {});
    toast.success("Admin user updated");
  }, []);
  const deleteAdminUser = useCallback((id: string) => {
    dispatch({ type: "REMOVE_ADMIN_USER", id });
    api.deleteAdminUser(id).catch(() => {});
    toast("Admin user removed", { icon: "🗑️" });
  }, []);

  // === TIME POLICIES ===
  const addTimePolicy = useCallback((p: TimePolicy) => {
    dispatch({ type: "ADD_TIME_POLICY", policy: p });
    api.createTimePolicy(p).catch(() => {});
    toast.success("Time policy created");
  }, []);
  const updateTimePolicy = useCallback((id: string, changes: Partial<TimePolicy>) => {
    dispatch({ type: "UPDATE_TIME_POLICY", id, changes });
    api.updateTimePolicy(id, changes).catch(() => {});
    toast.success("Time policy updated");
  }, []);
  const deleteTimePolicy = useCallback((id: string) => {
    dispatch({ type: "REMOVE_TIME_POLICY", id });
    api.deleteTimePolicy(id).catch(() => {});
    toast("Time policy removed", { icon: "🗑️" });
  }, []);

  // === SYSTEM SETTINGS ===
  const updateSystemSettings = useCallback((changes: Partial<SystemSettings>) => {
    dispatch({ type: "UPDATE_SYSTEM_SETTINGS", changes });
    api.updateSystemSettings(changes).catch(() => {});
    toast.success("Settings updated");
  }, []);

  // === PROCTOR FLAGS ===
  const dismissProctorFlag = useCallback((id: string) => {
    const name = state.user?.name || "Admin";
    dispatch({ type: "DISMISS_PROCTOR_FLAG", id, dismissedBy: name });
    api.dismissFlag(id).catch(() => {});
    toast("Flag dismissed", { icon: "✅" });
  }, [state.user]);

  const addProctorFlag = useCallback((flag: ProctorFlag) => {
    dispatch({ type: "ADD_PROCTOR_FLAG", flag });
  }, []);

  return (
    <AdminStore.Provider value={{
      state, login, setUser, logout,
      addStudent, updateStudent, deleteStudent, toggleSelectStudent, selectAllStudents, clearSelectStudents,
      bulkSuspendStudents, bulkReactivateStudents, bulkDeleteStudents,
      addQuestion, updateQuestion, deleteQuestion, toggleSelectQuestion, clearSelectQuestions,
      bulkDeleteQuestions, bulkAddQuestions,
      addSchedule, updateSchedule, deleteSchedule, toggleSelectSchedule, clearSelectSchedules,
      updateSession,
      addTemplate, updateTemplate, deleteTemplate,
      addResult, updateResult,
      addCertification, updateCertification, deleteCertification, awardCertification, revokeCertification,
      addAdminUser, updateAdminUser, deleteAdminUser,
      addTimePolicy, updateTimePolicy, deleteTimePolicy,
      updateSystemSettings,
      dismissProctorFlag, addProctorFlag,
      addAuditLog,
    }}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </AdminStore.Provider>
  );
}

export function useAdminStore(): AdminStoreValue {
  const ctx = useContext(AdminStore);
  if (!ctx) throw new Error("useAdminStore must be used within AdminStoreProvider");
  return ctx;
}

export async function loadAllFromApi(dispatch: React.Dispatch<any>) {
  dispatch({ type: "SET_LOADING", loading: true });
  try {
    const [
      students, examResults, quizQuestions, schedules, sessions,
      templates, certifications, awardedCerts, adminUsers,
      timePolicies, systemSettings, proctorFlags, questionAnalytics, auditLog,
    ] = await Promise.all([
      api.getStudents().catch(() => []),
      api.getExamResults().catch(() => []),
      api.getQuestions().catch(() => []),
      api.getSchedules().catch(() => []),
      api.getSessions().catch(() => []),
      api.getTemplates().catch(() => []),
      api.getCertifications().catch(() => []),
      api.getAwardedCerts().catch(() => []),
      api.getAdminUsers().catch(() => []),
      api.getTimePolicies().catch(() => []),
      api.getSystemSettings().catch(() => ({})),
      api.getProctorFlags().catch(() => []),
      api.getQuestionAnalytics().catch(() => []),
      api.getAuditLog().catch(() => []),
    ]);

    const normalizedResults = examResults.map((result: any) => ({
      ...result,
      studentId: result.studentId ?? result.student_id,
      studentName: result.studentName ?? result.student_name,
      examId: result.examId ?? result.exam_id,
      examTitle: result.examTitle ?? result.exam_title,
      sectionScores: result.sectionScores ?? result.section_scores ?? [],
    }));
    const normalizedCertifications = certifications.map((certification: any) => ({
      ...certification,
      minPassingScore: certification.minPassingScore ?? certification.min_passing_score,
      linkedExamIds: certification.linkedExamIds ?? certification.linked_exam_ids ?? [],
      validityDays: certification.validityDays ?? certification.validity_days,
      badgeSvg: certification.badgeSvg ?? certification.badge_svg ?? "",
      createdAt: certification.createdAt ?? certification.created_at_date,
    }));
    const normalizedAwardedCerts = awardedCerts.map((award: any) => ({
      ...award,
      certId: award.certId ?? award.cert_id,
      studentId: award.studentId ?? award.student_id,
      studentName: award.studentName ?? award.student_name,
      certTitle: award.certTitle ?? award.cert_title,
      awardedDate: award.awardedDate ?? award.awarded_date,
      expiresAt: award.expiresAt ?? award.expires_at,
      badgeSvg: award.badgeSvg ?? award.badge_svg ?? "",
    }));
    const normalizedAnalytics = questionAnalytics.map((analytic: any) => ({
      ...analytic,
      questionId: analytic.questionId ?? analytic.question_id,
      questionText: analytic.questionText ?? analytic.question_text,
      timesAnswered: analytic.timesAnswered ?? analytic.times_answered ?? 0,
      timesCorrect: analytic.timesCorrect ?? analytic.times_correct ?? 0,
      correctRate: analytic.correctRate ?? analytic.correct_rate ?? 0,
      avgTimeSpent: analytic.avgTimeSpent ?? analytic.avg_time_spent ?? 0,
      discriminationIndex: analytic.discriminationIndex ?? analytic.discrimination_index ?? null,
      answerDistribution: analytic.answerDistribution ?? analytic.answer_distribution ?? [],
    }));

    dispatch({
      type: "LOAD_STATE",
      state: {
        students, examResults: normalizedResults, quizQuestions, schedules, sessions,
        templates, certifications: normalizedCertifications, awardedCerts: normalizedAwardedCerts, adminUsers,
        timePolicies, systemSettings, proctorFlags, questionAnalytics: normalizedAnalytics, auditLog,
        apiMode: true,
      },
    });
    return true;
  } catch (err) {
    dispatch({ type: "SET_LOADING", loading: false });
    console.error("Failed to load from API:", err);
    return false;
  }
}

export function useAdminApi() {
  const { state } = useAdminStore();
  const dispatch = useContext(DispatchContext);
  const loadFromApi = useCallback(async () => {
    if (!dispatch) return false;
    return loadAllFromApi(dispatch);
  }, [dispatch]);
  return { ...api, state, loading: state.loading, apiMode: state.apiMode, loadFromApi };
}

export function useDispatch() {
  const dispatch = useContext(DispatchContext);
  if (!dispatch) throw new Error("useDispatch must be used within AdminStoreProvider");
  return dispatch;
}
