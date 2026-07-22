export interface Student {
  id: string;
  name: string;
  email: string;
  status: "active" | "suspended" | "inactive";
  lastActive: string;
  examsTaken: number;
  avgScore: number;
  joinDate: string;
}

export interface ExamResultRecord {
  studentId: string;
  studentName: string;
  examId: string;
  examTitle: string;
  score: number;
  passed: boolean;
  duration: number;
  date: string;
  sectionScores: { section: string; score: number }[];
  answers?: Record<number, { chosen: string | string[]; correct: string | string[]; correctAnswer: boolean }>;
}

export interface QuizQuestion {
  id: string;
  domain: string;
  question: string;
  type: "multiple-choice" | "true-false" | "multiple-answer";
  options: string[];
  correctAnswer: string | string[];
  difficulty: "easy" | "medium" | "hard";
  created: string;
  tags?: string[];
}

export interface ExamSchedule {
  id: string;
  title: string;
  description: string;
  examType: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes: number;
  totalQuestions: number;
  passingScore: number;
  assignedStudentIds: string[];
  assignedQuestionIds: string[];
  status: "scheduled" | "active" | "completed" | "cancelled";
  createdBy: string;
  createdAt: string;
}

export interface ExamSession {
  id: string;
  scheduleId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  status: "not-started" | "in-progress" | "completed" | "terminated";
  score: number | null;
  passed: boolean | null;
  startedAt: string | null;
  completedAt: string | null;
  duration: number | null;
  answers: Record<number, string | string[]>;
  flags?: { questionIndex: number; reason: string; timestamp: string; severity?: string }[];
  warnings?: number;
}

export interface ExamTemplate {
  id: string;
  title: string;
  description: string;
  examType: string;
  durationMinutes: number;
  totalQuestions: number;
  passingScore: number;
  sections: ExamTemplateSection[];
  createdAt: string;
  updatedAt: string;
}

export interface ExamTemplateSection {
  id: string;
  title: string;
  description: string;
  domain: string;
  poolSize: number;
  questionsToSelect: number;
  assignedQuestionIds: string[];
}

export interface Certification {
  id: string;
  title: string;
  description: string;
  issuer: string;
  badgeSvg: string;
  minPassingScore: number;
  linkedExamIds: string[];
  validityDays: number;
  createdAt: string;
}

export interface AwardedCertification {
  id: string;
  certId: string;
  studentId: string;
  studentName: string;
  certTitle: string;
  awardedDate: string;
  expiresAt: string;
  score: number;
  badgeSvg: string;
}

export interface AdminPermission {
  id: string;
  username: string;
  password: string;
  name: string;
  role: "super-admin" | "proctor" | "content-editor" | "read-only";
  permissions: string[];
  lastLogin: string | null;
  createdAt: string;
}

export interface TimePolicy {
  id: string;
  title: string;
  description: string;
  examType: string;
  baseDurationMinutes: number;
  extendedDurationMinutes: number | null;
  gracePeriodMinutes: number;
  allowedStartWindowMinutes: number;
  autoSubmitOnTimeUp: boolean;
  createdAt: string;
}

export interface SystemSettings {
  allowRegistration: boolean;
  maintenanceMode: boolean;
  defaultPassingScore: number;
  sessionTimeoutMinutes: number;
  maxLoginAttempts: number;
  auditLogRetentionDays: number;
  emailNotifications: boolean;
  defaultLanguage: string;
}

export interface ProctorFlag {
  id: string;
  sessionId: string;
  studentId: string;
  studentName: string;
  examTitle: string;
  type: "tab-switch" | "copy-paste" | "time-warning" | "suspicious-activity" | "idle-timeout";
  message: string;
  timestamp: string;
  severity: "low" | "medium" | "high" | "critical";
  dismissed: boolean;
  dismissedBy: string | null;
}

export interface QuestionAnalytics {
  questionId: string;
  questionText: string;
  domain: string;
  difficulty: string;
  timesAnswered: number;
  timesCorrect: number;
  correctRate: number;
  avgTimeSpent: number;
  discriminationIndex: number;
  answerDistribution: { answer: string; count: number }[];
}

export const students: Student[] = [
  { id: "S001", name: "Alice Johnson", email: "alice@example.com", status: "active", lastActive: "2 min ago", examsTaken: 12, avgScore: 85, joinDate: "2025-11-01" },
  { id: "S002", name: "Bob Smith", email: "bob@example.com", status: "active", lastActive: "15 min ago", examsTaken: 8, avgScore: 72, joinDate: "2025-12-10" },
  { id: "S003", name: "Charlie Lee", email: "charlie@example.com", status: "inactive", lastActive: "3 days ago", examsTaken: 5, avgScore: 91, joinDate: "2026-01-05" },
  { id: "S004", name: "Diana Prince", email: "diana@example.com", status: "active", lastActive: "1 hour ago", examsTaken: 20, avgScore: 94, joinDate: "2025-10-15" },
  { id: "S005", name: "Eve Torres", email: "eve@example.com", status: "suspended", lastActive: "1 week ago", examsTaken: 3, avgScore: 45, joinDate: "2026-02-10" },
  { id: "S006", name: "Frank Castle", email: "frank@example.com", status: "active", lastActive: "5 min ago", examsTaken: 15, avgScore: 88, joinDate: "2025-09-20" },
  { id: "S007", name: "Grace Hopper", email: "grace@example.com", status: "active", lastActive: "30 min ago", examsTaken: 7, avgScore: 96, joinDate: "2026-01-20" },
  { id: "S008", name: "Hank Pym", email: "hank@example.com", status: "inactive", lastActive: "1 month ago", examsTaken: 2, avgScore: 55, joinDate: "2026-03-01" },
];

export const examResults: ExamResultRecord[] = [
  { studentId: "S001", studentName: "Alice Johnson", examId: "ceh-practical", examTitle: "CEH Practical", score: 88, passed: true, duration: 2800, date: "2026-07-15", sectionScores: [{ section: "Reconnaissance", score: 90 }, { section: "Scanning", score: 85 }, { section: "Exploitation", score: 80 }, { section: "Web Security", score: 100 }, { section: "Cryptography", score: 85 }], answers: { 0: { chosen: "SYN Stealth", correct: "SYN Stealth", correctAnswer: true }, 1: { chosen: "True", correct: "True", correctAnswer: true }, 2: { chosen: "-O", correct: "-O", correctAnswer: true }, 3: { chosen: "161", correct: "161", correctAnswer: true }, 4: { chosen: "Target connects back to attacker", correct: "Target connects back to attacker", correctAnswer: true }, 5: { chosen: "True", correct: "True", correctAnswer: true }, 6: { chosen: "Database layer", correct: "Database layer", correctAnswer: true }, 7: { chosen: "GET", correct: "GET", correctAnswer: true }, 8: { chosen: "True", correct: "True", correctAnswer: true }, 9: { chosen: "Bind public key to identity", correct: "Bind public key to identity", correctAnswer: true } } },
  { studentId: "S002", studentName: "Bob Smith", examId: "ceh-practical", examTitle: "CEH Practical", score: 72, passed: true, duration: 3400, date: "2026-07-14", sectionScores: [{ section: "Reconnaissance", score: 60 }, { section: "Scanning", score: 80 }, { section: "Exploitation", score: 60 }, { section: "Web Security", score: 80 }, { section: "Cryptography", score: 80 }], answers: { 0: { chosen: "TCP Connect", correct: "SYN Stealth", correctAnswer: false }, 1: { chosen: "True", correct: "True", correctAnswer: true }, 2: { chosen: "-O", correct: "-O", correctAnswer: true }, 3: { chosen: "161", correct: "161", correctAnswer: true }, 4: { chosen: "Target connects back to attacker", correct: "Target connects back to attacker", correctAnswer: true }, 5: { chosen: "True", correct: "True", correctAnswer: true }, 6: { chosen: "Database layer", correct: "Database layer", correctAnswer: true }, 7: { chosen: "GET", correct: "GET", correctAnswer: true }, 8: { chosen: "True", correct: "True", correctAnswer: true }, 9: { chosen: "Encrypt traffic", correct: "Bind public key to identity", correctAnswer: false } } },
  { studentId: "S004", studentName: "Diana Prince", examId: "ceh-practical", examTitle: "CEH Practical", score: 96, passed: true, duration: 1800, date: "2026-07-13", sectionScores: [{ section: "Reconnaissance", score: 100 }, { section: "Scanning", score: 100 }, { section: "Exploitation", score: 80 }, { section: "Web Security", score: 100 }, { section: "Cryptography", score: 100 }], answers: { 0: { chosen: "SYN Stealth", correct: "SYN Stealth", correctAnswer: true }, 1: { chosen: "True", correct: "True", correctAnswer: true }, 2: { chosen: "-O", correct: "-O", correctAnswer: true }, 3: { chosen: "161", correct: "161", correctAnswer: true }, 4: { chosen: "Target connects back to attacker", correct: "Target connects back to attacker", correctAnswer: true }, 5: { chosen: "True", correct: "True", correctAnswer: true }, 6: { chosen: "Database layer", correct: "Database layer", correctAnswer: true }, 7: { chosen: "POST", correct: "GET", correctAnswer: false }, 8: { chosen: "True", correct: "True", correctAnswer: true }, 9: { chosen: "Bind public key to identity", correct: "Bind public key to identity", correctAnswer: true } } },
  { studentId: "S006", studentName: "Frank Castle", examId: "ceh-practical", examTitle: "CEH Practical", score: 80, passed: true, duration: 3100, date: "2026-07-12", sectionScores: [{ section: "Reconnaissance", score: 80 }, { section: "Scanning", score: 60 }, { section: "Exploitation", score: 80 }, { section: "Web Security", score: 80 }, { section: "Cryptography", score: 100 }] },
  { studentId: "S005", studentName: "Eve Torres", examId: "ceh-practical", examTitle: "CEH Practical", score: 45, passed: false, duration: 2700, date: "2026-07-10", sectionScores: [{ section: "Reconnaissance", score: 40 }, { section: "Scanning", score: 40 }, { section: "Exploitation", score: 60 }, { section: "Web Security", score: 20 }, { section: "Cryptography", score: 65 }] },
  { studentId: "S007", studentName: "Grace Hopper", examId: "ceh-practical", examTitle: "CEH Practical", score: 92, passed: true, duration: 2200, date: "2026-07-09", sectionScores: [{ section: "Reconnaissance", score: 100 }, { section: "Scanning", score: 100 }, { section: "Exploitation", score: 80 }, { section: "Web Security", score: 80 }, { section: "Cryptography", score: 100 }] },
  { studentId: "S008", studentName: "Hank Pym", examId: "ceh-practical", examTitle: "CEH Practical", score: 55, passed: false, duration: 3200, date: "2026-07-08", sectionScores: [{ section: "Reconnaissance", score: 40 }, { section: "Scanning", score: 60 }, { section: "Exploitation", score: 40 }, { section: "Web Security", score: 60 }, { section: "Cryptography", score: 75 }] },
  { studentId: "S003", studentName: "Charlie Lee", examId: "ceh-practical", examTitle: "CEH Practical", score: 91, passed: true, duration: 2400, date: "2026-07-06", sectionScores: [{ section: "Reconnaissance", score: 80 }, { section: "Scanning", score: 100 }, { section: "Exploitation", score: 100 }, { section: "Web Security", score: 80 }, { section: "Cryptography", score: 95 }] },
];

export const quizQuestions: QuizQuestion[] = [
  { id: "Q001", domain: "Reconnaissance", question: "Which Nmap scan type sends a SYN packet and waits for a SYN/ACK?", type: "multiple-choice", options: ["TCP Connect", "SYN Stealth", "Ping Sweep", "UDP Scan"], correctAnswer: "SYN Stealth", difficulty: "medium", created: "2026-06-01" },
  { id: "Q002", domain: "Reconnaissance", question: "The Harvester is a tool for passive reconnaissance.", type: "true-false", options: ["True", "False"], correctAnswer: "True", difficulty: "easy", created: "2026-06-02" },
  { id: "Q003", domain: "Scanning & Enumeration", question: "Which Nmap flag detects the OS of a target?", type: "multiple-choice", options: ["-sV", "-O", "-A", "-T4"], correctAnswer: "-O", difficulty: "easy", created: "2026-06-03" },
  { id: "Q004", domain: "Scanning & Enumeration", question: "Which port is associated with SNMP?", type: "multiple-choice", options: ["143", "161", "443", "3306"], correctAnswer: "161", difficulty: "medium", created: "2026-06-04" },
  { id: "Q005", domain: "Exploitation", question: "What is a reverse shell?", type: "multiple-choice", options: ["Target connects back to attacker", "Attacker connects to target", "Reverse TCP port", "Byte reversal"], correctAnswer: "Target connects back to attacker", difficulty: "medium", created: "2026-06-05" },
  { id: "Q006", domain: "Exploitation", question: "Privilege escalation tools include JuicyPotato and PrintNightmare.", type: "true-false", options: ["True", "False"], correctAnswer: "True", difficulty: "hard", created: "2026-06-06" },
  { id: "Q007", domain: "Web Security", question: "What does SQL injection target?", type: "multiple-choice", options: ["Web server", "Database layer", "JavaScript", "Network firewall"], correctAnswer: "Database layer", difficulty: "easy", created: "2026-06-07" },
  { id: "Q008", domain: "Web Security", question: "Which HTTP method is used in CSRF attacks?", type: "multiple-choice", options: ["GET", "POST", "PUT", "DELETE"], correctAnswer: "GET", difficulty: "medium", created: "2026-06-08" },
  { id: "Q009", domain: "Cryptography", question: "AES-256 is a symmetric encryption algorithm.", type: "true-false", options: ["True", "False"], correctAnswer: "True", difficulty: "easy", created: "2026-06-09" },
  { id: "Q010", domain: "Cryptography", question: "What is the purpose of a digital certificate in PKI?", type: "multiple-choice", options: ["Encrypt traffic", "Bind public key to identity", "Store passwords", "Prevent DDoS"], correctAnswer: "Bind public key to identity", difficulty: "medium", created: "2026-06-10" },
  { id: "Q011", domain: "Network Security", question: "Which protocol provides encrypted remote shell access?", type: "multiple-choice", options: ["Telnet", "SSH", "FTP", "SNMP"], correctAnswer: "SSH", difficulty: "easy", created: "2026-06-11" },
  { id: "Q012", domain: "Network Security", question: "WPA3 uses SAE handshake.", type: "true-false", options: ["True", "False"], correctAnswer: "True", difficulty: "medium", created: "2026-06-12" },
  { id: "Q013", domain: "Reconnaissance", question: "What is WHOIS lookup used for?", type: "multiple-choice", options: ["Port scanning", "Domain registration info", "Password cracking", "Traffic analysis"], correctAnswer: "Domain registration info", difficulty: "easy", created: "2026-06-13", tags: ["OSINT"] },
  { id: "Q014", domain: "Exploitation", question: "Which Metasploit payload provides an interactive shell on Windows?", type: "multiple-choice", options: ["reverse_tcp", "meterpreter", "bind_shell", "shell_reverse"], correctAnswer: "meterpreter", difficulty: "hard", created: "2026-06-14" },
  { id: "Q015", domain: "Web Security", question: "What is XSS?", type: "multiple-choice", options: ["Cross-Site Scripting", "XML Scripting", "XSS Scanning", "None"], correctAnswer: "Cross-Site Scripting", difficulty: "easy", created: "2026-06-15" },
];

export const weeklyActivity = [
  { day: "Mon", exams: 12, students: 8 },
  { day: "Tue", exams: 18, students: 14 },
  { day: "Wed", exams: 24, students: 20 },
  { day: "Thu", exams: 15, students: 12 },
  { day: "Fri", exams: 22, students: 18 },
  { day: "Sat", exams: 8, students: 6 },
  { day: "Sun", exams: 5, students: 4 },
];

export const domainPerformance = [
  { domain: "Reconnaissance", avgScore: 74 },
  { domain: "Scanning & Enumeration", avgScore: 78 },
  { domain: "Exploitation", avgScore: 70 },
  { domain: "Web Security", avgScore: 76 },
  { domain: "Cryptography & Network", avgScore: 85 },
];

export const monthlyTrends = [
  { month: "Feb", exams: 45, passRate: 78 },
  { month: "Mar", exams: 52, passRate: 82 },
  { month: "Apr", exams: 48, passRate: 75 },
  { month: "May", exams: 63, passRate: 80 },
  { month: "Jun", exams: 58, passRate: 85 },
  { month: "Jul", exams: 72, passRate: 88 },
];

export const initialSchedules: ExamSchedule[] = [
  { id: "SCH-001", title: "CEH Practical - July Batch", description: "Certified Ethical Hacker practical exam for July cohort", examType: "CEH Practical", scheduledDate: "2026-07-25", scheduledTime: "09:00", durationMinutes: 60, totalQuestions: 25, passingScore: 70, assignedStudentIds: ["S001", "S002", "S004", "S006", "S007"], assignedQuestionIds: ["Q001", "Q003", "Q005", "Q007", "Q009", "Q011", "Q013", "Q015"], status: "scheduled", createdBy: "admin", createdAt: "2026-07-01" },
  { id: "SCH-002", title: "Web Security Assessment", description: "Focused exam on OWASP Top 10 and web exploitation", examType: "Web Security", scheduledDate: "2026-07-28", scheduledTime: "14:00", durationMinutes: 45, totalQuestions: 15, passingScore: 75, assignedStudentIds: ["S001", "S003", "S006", "S008"], assignedQuestionIds: ["Q007", "Q008", "Q015"], status: "scheduled", createdBy: "admin", createdAt: "2026-07-05" },
  { id: "SCH-003", title: "Reconnaissance Skills Test", description: "Quick assessment on reconnaissance techniques", examType: "Reconnaissance", scheduledDate: "2026-07-20", scheduledTime: "10:30", durationMinutes: 30, totalQuestions: 10, passingScore: 60, assignedStudentIds: ["S002", "S004", "S007"], assignedQuestionIds: ["Q001", "Q002", "Q013"], status: "completed", createdBy: "admin", createdAt: "2026-06-20" },
];

export const initialSessions: ExamSession[] = [
  { id: "SES-001", scheduleId: "SCH-003", examTitle: "Reconnaissance Skills Test", studentId: "S002", studentName: "Bob Smith", status: "completed", score: 70, passed: true, startedAt: "2026-07-20T10:30:00", completedAt: "2026-07-20T11:00:00", duration: 1800, answers: {} },
  { id: "SES-002", scheduleId: "SCH-003", examTitle: "Reconnaissance Skills Test", studentId: "S004", studentName: "Diana Prince", status: "completed", score: 100, passed: true, startedAt: "2026-07-20T10:30:00", completedAt: "2026-07-20T10:50:00", duration: 1200, answers: {} },
  { id: "SES-003", scheduleId: "SCH-001", examTitle: "CEH Practical - July Batch", studentId: "S001", studentName: "Alice Johnson", status: "in-progress", score: null, passed: null, startedAt: "2026-07-21T09:00:00", completedAt: null, duration: null, answers: {}, flags: [], warnings: 0 },
  { id: "SES-004", scheduleId: "SCH-001", examTitle: "CEH Practical - July Batch", studentId: "S007", studentName: "Grace Hopper", status: "not-started", score: null, passed: null, startedAt: null, completedAt: null, duration: null, answers: {}, flags: [], warnings: 0 },
  { id: "SES-005", scheduleId: "SCH-001", examTitle: "CEH Practical - July Batch", studentId: "S004", studentName: "Diana Prince", status: "in-progress", score: null, passed: null, startedAt: "2026-07-21T09:05:00", completedAt: null, duration: null, answers: {}, flags: [{ questionIndex: 2, reason: "Tab switch detected", timestamp: "2026-07-21T09:12:00", severity: "high" }], warnings: 1 },
];

export const initialTemplates: ExamTemplate[] = [
  { id: "TMP-001", title: "CEH Practical Standard", description: "Standard CEH Practical exam template with all core domains", examType: "CEH Practical", durationMinutes: 60, totalQuestions: 25, passingScore: 70, sections: [
    { id: "TSEC-001", title: "Reconnaissance", description: "Information gathering techniques", domain: "Reconnaissance", poolSize: 5, questionsToSelect: 3, assignedQuestionIds: ["Q001", "Q002", "Q013"] },
    { id: "TSEC-002", title: "Scanning & Enumeration", description: "Network scanning and service enumeration", domain: "Scanning & Enumeration", poolSize: 4, questionsToSelect: 2, assignedQuestionIds: ["Q003", "Q004"] },
    { id: "TSEC-003", title: "Exploitation", description: "Vulnerability exploitation techniques", domain: "Exploitation", poolSize: 5, questionsToSelect: 3, assignedQuestionIds: ["Q005", "Q006", "Q014"] },
  ], createdAt: "2026-06-01", updatedAt: "2026-07-01" },
  { id: "TMP-002", title: "Web Security Assessment", description: "OWASP-focused web security evaluation", examType: "Web Security", durationMinutes: 45, totalQuestions: 15, passingScore: 75, sections: [
    { id: "TSEC-004", title: "Web Fundamentals", description: "Core web security concepts", domain: "Web Security", poolSize: 5, questionsToSelect: 3, assignedQuestionIds: ["Q007", "Q008", "Q015"] },
  ], createdAt: "2026-06-15", updatedAt: "2026-07-05" },
];

export const initialCertifications: Certification[] = [
  { id: "CERT-001", title: "Certified Ethical Hacker", description: "Industry-standard certification for ethical hacking and penetration testing", issuer: "VulnHat", badgeSvg: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00ff41" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00ff41" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00ff41" font-size="10" font-weight="bold">CEH</text></svg>', minPassingScore: 70, linkedExamIds: ["ceh-practical"], validityDays: 1095, createdAt: "2026-01-01" },
  { id: "CERT-002", title: "Web Security Specialist", description: "Specialized certification in web application security", issuer: "VulnHat", badgeSvg: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00d4ff" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00d4ff" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00d4ff" font-size="8" font-weight="bold">WSS</text></svg>', minPassingScore: 75, linkedExamIds: ["web-security"], validityDays: 730, createdAt: "2026-02-01" },
];

export const initialAwardedCerts: AwardedCertification[] = [
  { id: "AC-001", certId: "CERT-001", studentId: "S001", studentName: "Alice Johnson", certTitle: "Certified Ethical Hacker", awardedDate: "2026-07-15", expiresAt: "2029-07-15", score: 88, badgeSvg: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00ff41" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00ff41" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00ff41" font-size="10" font-weight="bold">CEH</text></svg>' },
  { id: "AC-002", certId: "CERT-001", studentId: "S004", studentName: "Diana Prince", certTitle: "Certified Ethical Hacker", awardedDate: "2026-07-13", expiresAt: "2029-07-13", score: 96, badgeSvg: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00ff41" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00ff41" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00ff41" font-size="10" font-weight="bold">CEH</text></svg>' },
  { id: "AC-003", certId: "CERT-001", studentId: "S006", studentName: "Frank Castle", certTitle: "Certified Ethical Hacker", awardedDate: "2026-07-12", expiresAt: "2029-07-12", score: 80, badgeSvg: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00ff41" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00ff41" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00ff41" font-size="10" font-weight="bold">CEH</text></svg>' },
];

export const initialAdminUsers: AdminPermission[] = [
  { id: "AU-001", username: "admin", password: "admin", name: "Administrator", role: "super-admin", permissions: ["read", "write", "delete", "manage-users", "manage-questions", "manage-certifications", "manage-settings", "proctor"], lastLogin: "2026-07-21T09:00:00", createdAt: "2026-01-01" },
  { id: "AU-002", username: "proctor1", password: "proctor1", name: "John Proctor", role: "proctor", permissions: ["read", "proctor"], lastLogin: "2026-07-20T14:00:00", createdAt: "2026-03-01" },
  { id: "AU-003", username: "editor1", password: "editor1", name: "Sarah Editor", role: "content-editor", permissions: ["read", "write", "manage-questions"], lastLogin: null, createdAt: "2026-04-01" },
];

export const initialTimePolicies: TimePolicy[] = [
  { id: "TP-001", title: "Standard CEH Policy", description: "Default time policy for CEH Practical exams", examType: "CEH Practical", baseDurationMinutes: 60, extendedDurationMinutes: 90, gracePeriodMinutes: 5, allowedStartWindowMinutes: 30, autoSubmitOnTimeUp: true, createdAt: "2026-01-01" },
  { id: "TP-002", title: "Web Security Policy", description: "Time policy for web security assessments", examType: "Web Security", baseDurationMinutes: 45, extendedDurationMinutes: null, gracePeriodMinutes: 3, allowedStartWindowMinutes: 15, autoSubmitOnTimeUp: true, createdAt: "2026-02-01" },
  { id: "TP-003", title: "Reconnaissance Quick Test", description: "Quick assessment time policy", examType: "Reconnaissance", baseDurationMinutes: 30, extendedDurationMinutes: 45, gracePeriodMinutes: 2, allowedStartWindowMinutes: 10, autoSubmitOnTimeUp: true, createdAt: "2026-03-01" },
];

export const defaultSystemSettings: SystemSettings = {
  allowRegistration: true,
  maintenanceMode: false,
  defaultPassingScore: 70,
  sessionTimeoutMinutes: 120,
  maxLoginAttempts: 5,
  auditLogRetentionDays: 365,
  emailNotifications: true,
  defaultLanguage: "en",
};

export const initialProctorFlags: ProctorFlag[] = [
  { id: "PF-001", sessionId: "SES-003", studentId: "S001", studentName: "Alice Johnson", examTitle: "CEH Practical - July Batch", type: "tab-switch", message: "Student switched away from exam tab", timestamp: "2026-07-21T09:12:00", severity: "high", dismissed: false, dismissedBy: null },
  { id: "PF-002", sessionId: "SES-003", studentId: "S001", studentName: "Alice Johnson", examTitle: "CEH Practical - July Batch", type: "idle-timeout", message: "Student inactive for 5+ minutes", timestamp: "2026-07-21T09:20:00", severity: "medium", dismissed: false, dismissedBy: null },
];

export const initialQuestionAnalytics: QuestionAnalytics[] = [
  { questionId: "Q001", questionText: "Which Nmap scan type sends a SYN packet and waits for a SYN/ACK?", domain: "Reconnaissance", difficulty: "medium", timesAnswered: 8, timesCorrect: 6, correctRate: 75, avgTimeSpent: 45, discriminationIndex: 0.6, answerDistribution: [{ answer: "TCP Connect", count: 1 }, { answer: "SYN Stealth", count: 6 }, { answer: "Ping Sweep", count: 1 }, { answer: "UDP Scan", count: 0 }] },
  { questionId: "Q002", questionText: "The Harvester is a tool for passive reconnaissance.", domain: "Reconnaissance", difficulty: "easy", timesAnswered: 8, timesCorrect: 8, correctRate: 100, avgTimeSpent: 20, discriminationIndex: 0.0, answerDistribution: [{ answer: "True", count: 8 }, { answer: "False", count: 0 }] },
  { questionId: "Q005", questionText: "What is a reverse shell?", domain: "Exploitation", difficulty: "medium", timesAnswered: 8, timesCorrect: 5, correctRate: 62.5, avgTimeSpent: 55, discriminationIndex: 0.7, answerDistribution: [{ answer: "Target connects back to attacker", count: 5 }, { answer: "Attacker connects to target", count: 2 }, { answer: "Reverse TCP port", count: 1 }, { answer: "Byte reversal", count: 0 }] },
  { questionId: "Q007", questionText: "What does SQL injection target?", domain: "Web Security", difficulty: "easy", timesAnswered: 8, timesCorrect: 7, correctRate: 87.5, avgTimeSpent: 30, discriminationIndex: 0.4, answerDistribution: [{ answer: "Web server", count: 0 }, { answer: "Database layer", count: 7 }, { answer: "JavaScript", count: 1 }, { answer: "Network firewall", count: 0 }] },
  { questionId: "Q010", questionText: "What is the purpose of a digital certificate in PKI?", domain: "Cryptography", difficulty: "medium", timesAnswered: 8, timesCorrect: 4, correctRate: 50, avgTimeSpent: 60, discriminationIndex: 0.8, answerDistribution: [{ answer: "Encrypt traffic", count: 3 }, { answer: "Bind public key to identity", count: 4 }, { answer: "Store passwords", count: 1 }, { answer: "Prevent DDoS", count: 0 }] },
];
