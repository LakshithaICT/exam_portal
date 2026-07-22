export interface ProctorUser {
  id: string;
  username: string;
  name: string;
  role: "proctor" | "admin";
  assignedStudentIds: string[];
}

export interface StudentTab {
  id: string;
  studentId: string;
  url: string;
  title: string;
  timestamp: number;
  isSuspicious: boolean;
}

export interface CameraFeed {
  studentId: string;
  studentName: string;
  active: boolean;
  streamId: string | null;
}

export interface ProctorAlert {
  id: string;
  studentId: string;
  studentName: string;
  type: "suspicious-tab" | "camera-off" | "tab-switch" | "idle" | "screen-share" | "copy-paste";
  message: string;
  url?: string;
  timestamp: number;
  read: boolean;
  severity: "low" | "medium" | "high" | "critical";
}

export interface ProctorAssignment {
  id: string;
  proctorId: string;
  studentId: string;
  studentName: string;
  examTitle: string;
  sessionId: string;
  status: "active" | "completed" | "terminated";
  startedAt: number;
}

export const SUSPICIOUS_DOMAINS = [
  "chatgpt.com", "openai.com", "claude.ai", "anthropic.com",
  "copilot.microsoft.com", "bard.google.com", "gemini.google.com",
  "wikipedia.org", "quizlet.com", "chegg.com", "coursehero.com",
  "brainly.com", "stackoverflow.com", "github.com",
  "youtube.com", "reddit.com", "discord.com", "telegram.org",
  "facebook.com", "twitter.com", "instagram.com", "tiktok.com",
  "whatsapp.com", "web.whatsapp.com",
  "google.com/search", "bing.com/search", "duckduckgo.com",
];

export const DEMO_PROCTORS: ProctorUser[] = [
  {
    id: "proctor-1",
    username: "proctor",
    name: "Security Proctor",
    role: "proctor",
    assignedStudentIds: ["student-1", "student-2", "student-3"],
  },
  {
    id: "admin-proctor",
    username: "admin",
    name: "Admin Proctor",
    role: "admin",
    assignedStudentIds: ["student-1", "student-2", "student-3", "student-4", "student-5", "student-6", "student-7", "student-8"],
  },
];

export interface MonitoredStudent {
  id: string;
  name: string;
  examTitle: string;
  status: "active" | "idle" | "completed" | "terminated";
  cameraOn: boolean;
  tabCount: number;
  flagCount: number;
}

export const DEMO_STUDENTS_MONITORING: MonitoredStudent[] = [
  { id: "student-1", name: "Alice Johnson", examTitle: "CEH Practical", status: "active" as const, cameraOn: true, tabCount: 3, flagCount: 1 },
  { id: "student-2", name: "Bob Smith", examTitle: "CEH Practical", status: "active" as const, cameraOn: true, tabCount: 2, flagCount: 0 },
  { id: "student-3", name: "Charlie Brown", examTitle: "CEH Practical", status: "active" as const, cameraOn: false, tabCount: 5, flagCount: 3 },
  { id: "student-4", name: "Diana Prince", examTitle: "Web Security Assessment", status: "idle" as const, cameraOn: true, tabCount: 1, flagCount: 0 },
  { id: "student-5", name: "Eve Torres", examTitle: "CEH Practical", status: "completed" as const, cameraOn: false, tabCount: 0, flagCount: 0 },
];

export const DEMO_TABS: StudentTab[] = [
  { id: "tab-1", studentId: "student-1", url: "https://owasp.org/www-community/attacks", title: "OWASP Attack Guide", timestamp: Date.now() - 120000, isSuspicious: false },
  { id: "tab-2", studentId: "student-1", url: "https://portswigger.net/web-security/sql-injection", title: "SQL Injection - PortSwigger", timestamp: Date.now() - 60000, isSuspicious: false },
  { id: "tab-3", studentId: "student-3", url: "https://chatgpt.com", title: "ChatGPT", timestamp: Date.now() - 30000, isSuspicious: true },
  { id: "tab-4", studentId: "student-3", url: "https://github.com/search?q=sqli+bypass", title: "GitHub Search - SQLi bypass", timestamp: Date.now() - 15000, isSuspicious: true },
  { id: "tab-5", studentId: "student-3", url: "https://stackoverflow.com/questions/12345", title: "How to bypass login - Stack Overflow", timestamp: Date.now() - 5000, isSuspicious: true },
  { id: "tab-6", studentId: "student-2", url: "https://nmap.org/man.html", title: "Nmap Reference Guide", timestamp: Date.now() - 90000, isSuspicious: false },
  { id: "tab-7", studentId: "student-2", url: "https://exploit-db.com", title: "Exploit Database", timestamp: Date.now() - 45000, isSuspicious: false },
  { id: "tab-8", studentId: "student-4", url: "https://pentest-tools.com", title: "Online Penetration Testing Tools", timestamp: Date.now() - 200000, isSuspicious: false },
];

export const DEMO_ALERTS: ProctorAlert[] = [
  { id: "alert-1", studentId: "student-3", studentName: "Charlie Brown", type: "suspicious-tab", message: "Opened ChatGPT during exam", url: "https://chatgpt.com", timestamp: Date.now() - 30000, read: false, severity: "critical" },
  { id: "alert-2", studentId: "student-3", studentName: "Charlie Brown", type: "suspicious-tab", message: "Opened GitHub search for exploit code", url: "https://github.com/search?q=sqli+bypass", timestamp: Date.now() - 15000, read: false, severity: "critical" },
  { id: "alert-3", studentId: "student-3", studentName: "Charlie Brown", type: "suspicious-tab", message: "Opened Stack Overflow for answers", url: "https://stackoverflow.com/questions/12345", timestamp: Date.now() - 5000, read: false, severity: "high" },
  { id: "alert-4", studentId: "student-3", studentName: "Charlie Brown", type: "camera-off", message: "Camera turned off", timestamp: Date.now() - 120000, read: true, severity: "medium" },
  { id: "alert-5", studentId: "student-1", studentName: "Alice Johnson", type: "tab-switch", message: "Tab switch detected", timestamp: Date.now() - 600000, read: true, severity: "low" },
];
