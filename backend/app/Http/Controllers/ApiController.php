<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\ExamResult;
use App\Models\QuizQuestion;
use App\Models\ExamSchedule;
use App\Models\ExamSession;
use App\Models\ExamTemplate;
use App\Models\Certification;
use App\Models\AwardedCertification;
use App\Models\AdminUser;
use App\Models\TimePolicy;
use App\Models\SystemSetting;
use App\Models\ProctorFlag;
use App\Models\ProctorAssignment;
use App\Models\StudentTab;
use App\Models\QuestionAnalytic;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ApiController extends Controller
{
    private function issueToken(string $id, string $role, string $type): string
    {
        $token = Str::random(80);
        cache()->put('api_token_'.hash('sha256', $token), [
            'id' => $id,
            'role' => $role,
            'type' => $type,
        ], now()->addHours(8));

        return $token;
    }

    private function requireStudentOwner(Request $request, string $studentId): void
    {
        $actor = $request->attributes->get('actor');
        if (($actor['role'] ?? null) === 'student' && ($actor['id'] ?? null) !== $studentId) {
            abort(403, 'Students may only report their own exam session.');
        }
    }

    private function requireStaff(Request $request): void
    {
        if (($request->attributes->get('actor')['role'] ?? null) === 'student') {
            abort(403, 'Staff access required.');
        }
    }

    // === AUTH ===
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = AdminUser::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $user->update(['last_login' => now()->toIso8601String()]);

        return response()->json([
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'name' => $user->name,
                'role' => $user->role,
                'permissions' => $user->permissions,
            ],
            'token' => $this->issueToken($user->id, $user->role, 'staff'),
        ]);
    }

    // === STUDENTS ===
    public function getStudents()
    {
        return response()->json(Student::all());
    }

    public function getStudent($id)
    {
        $student = Student::find($id);
        if (!$student) return response()->json(['message' => 'Not found'], 404);
        return response()->json($student);
    }

    public function createStudent(Request $request)
    {
        $id = $request->input('id', 'S' . str_pad(Student::count() + 1, 3, '0', STR_PAD_LEFT));
        $student = Student::create(array_merge($request->all(), ['id' => $id]));
        return response()->json($student, 201);
    }

    public function updateStudent(Request $request, $id)
    {
        $student = Student::find($id);
        if (!$student) return response()->json(['message' => 'Not found'], 404);
        $student->update($request->all());
        return response()->json($student);
    }

    public function deleteStudent($id)
    {
        $student = Student::find($id);
        if (!$student) return response()->json(['message' => 'Not found'], 404);
        $student->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function bulkUpdateStudents(Request $request)
    {
        $ids = $request->input('ids', []);
        $updates = $request->input('updates', []);
        Student::whereIn('id', $ids)->update($updates);
        return response()->json(['message' => 'Updated']);
    }

    // === QUESTIONS ===
    public function getQuestions()
    {
        return response()->json(QuizQuestion::all());
    }

    public function getQuestion($id)
    {
        $question = QuizQuestion::find($id);
        if (!$question) return response()->json(['message' => 'Not found'], 404);
        return response()->json($question);
    }

    public function createQuestion(Request $request)
    {
        $question = QuizQuestion::create($request->all());
        return response()->json($question, 201);
    }

    public function updateQuestion(Request $request, $id)
    {
        $question = QuizQuestion::find($id);
        if (!$question) return response()->json(['message' => 'Not found'], 404);
        $question->update($request->all());
        return response()->json($question);
    }

    public function deleteQuestion($id)
    {
        $question = QuizQuestion::find($id);
        if (!$question) return response()->json(['message' => 'Not found'], 404);
        $question->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function bulkDeleteQuestions(Request $request)
    {
        $ids = $request->input('ids', []);
        QuizQuestion::whereIn('id', $ids)->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function bulkImportQuestions(Request $request)
    {
        $questions = $request->input('questions', []);
        foreach ($questions as $q) {
            QuizQuestion::updateOrCreate(['id' => $q['id']], $q);
        }
        return response()->json(['message' => 'Imported', 'count' => count($questions)], 201);
    }

    // === SCHEDULES ===
    public function getSchedules()
    {
        return response()->json(ExamSchedule::all());
    }

    public function createSchedule(Request $request)
    {
        $schedule = ExamSchedule::create($request->all());
        return response()->json($schedule, 201);
    }

    public function updateSchedule(Request $request, $id)
    {
        $schedule = ExamSchedule::find($id);
        if (!$schedule) return response()->json(['message' => 'Not found'], 404);
        $schedule->update($request->all());
        return response()->json($schedule);
    }

    public function deleteSchedule($id)
    {
        $schedule = ExamSchedule::find($id);
        if (!$schedule) return response()->json(['message' => 'Not found'], 404);
        $schedule->delete();
        return response()->json(['message' => 'Deleted']);
    }

    // === SESSIONS ===
    public function getSessions()
    {
        return response()->json(ExamSession::all());
    }

    public function updateSession(Request $request, $id)
    {
        $session = ExamSession::find($id);
        if (!$session) return response()->json(['message' => 'Not found'], 404);
        $session->update($request->all());
        return response()->json($session);
    }

    // === TEMPLATES ===
    public function getTemplates()
    {
        return response()->json(ExamTemplate::all());
    }

    public function createTemplate(Request $request)
    {
        $template = ExamTemplate::create($request->all());
        return response()->json($template, 201);
    }

    public function updateTemplate(Request $request, $id)
    {
        $template = ExamTemplate::find($id);
        if (!$template) return response()->json(['message' => 'Not found'], 404);
        $template->update($request->all());
        return response()->json($template);
    }

    public function deleteTemplate($id)
    {
        $template = ExamTemplate::find($id);
        if (!$template) return response()->json(['message' => 'Not found'], 404);
        $template->delete();
        return response()->json(['message' => 'Deleted']);
    }

    // === CERTIFICATIONS ===
    public function getCertifications()
    {
        return response()->json(Certification::all());
    }

    public function createCertification(Request $request)
    {
        $cert = Certification::create($request->all());
        return response()->json($cert, 201);
    }

    public function updateCertification(Request $request, $id)
    {
        $cert = Certification::find($id);
        if (!$cert) return response()->json(['message' => 'Not found'], 404);
        $cert->update($request->all());
        return response()->json($cert);
    }

    public function deleteCertification($id)
    {
        $cert = Certification::find($id);
        if (!$cert) return response()->json(['message' => 'Not found'], 404);
        $cert->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function getAwardedCerts()
    {
        return response()->json(AwardedCertification::all());
    }

    public function awardCertification(Request $request)
    {
        $cert = AwardedCertification::create($request->all());
        return response()->json($cert, 201);
    }

    public function revokeCertification($id)
    {
        $cert = AwardedCertification::find($id);
        if (!$cert) return response()->json(['message' => 'Not found'], 404);
        $cert->delete();
        return response()->json(['message' => 'Revoked']);
    }

    // === ADMIN USERS ===
    public function getAdminUsers()
    {
        return response()->json(AdminUser::all());
    }

    public function createAdminUser(Request $request)
    {
        $id = $request->input('id', 'AU-' . str_pad(AdminUser::count() + 1, 3, '0', STR_PAD_LEFT));
        $now = now()->toDateString();
        $user = AdminUser::create(array_merge($request->all(), [
            'id' => $id,
            'created_at_date' => $request->input('created_at_date', $now),
            'last_login' => $request->input('last_login', null),
        ]));
        return response()->json($user, 201);
    }

    public function updateAdminUser(Request $request, $id)
    {
        $user = AdminUser::find($id);
        if (!$user) return response()->json(['message' => 'Not found'], 404);
        $data = $request->all();
        if (!isset($data['password']) || $data['password'] === '') {
            unset($data['password']);
        }
        $user->update($data);
        return response()->json([
            'id' => $user->id,
            'username' => $user->username,
            'name' => $user->name,
            'role' => $user->role,
            'permissions' => $user->permissions,
            'last_login' => $user->last_login,
            'created_at_date' => $user->created_at_date,
        ]);
    }

    public function deleteAdminUser($id)
    {
        $user = AdminUser::find($id);
        if (!$user) return response()->json(['message' => 'Not found'], 404);
        $user->delete();
        return response()->json(['message' => 'Deleted']);
    }

    // === TIME POLICIES ===
    public function getTimePolicies()
    {
        return response()->json(TimePolicy::all());
    }

    public function createTimePolicy(Request $request)
    {
        $policy = TimePolicy::create($request->all());
        return response()->json($policy, 201);
    }

    public function updateTimePolicy(Request $request, $id)
    {
        $policy = TimePolicy::find($id);
        if (!$policy) return response()->json(['message' => 'Not found'], 404);
        $policy->update($request->all());
        return response()->json($policy);
    }

    public function deleteTimePolicy($id)
    {
        $policy = TimePolicy::find($id);
        if (!$policy) return response()->json(['message' => 'Not found'], 404);
        $policy->delete();
        return response()->json(['message' => 'Deleted']);
    }

    // === SYSTEM SETTINGS ===
    public function getSystemSettings()
    {
        $settings = SystemSetting::pluck('value', 'key')->toArray();
        foreach ($settings as $key => $value) {
            if ($value === 'true') $settings[$key] = true;
            elseif ($value === 'false') $settings[$key] = false;
            elseif (is_numeric($value)) $settings[$key] = (int) $value;
        }
        return response()->json($settings);
    }

    public function updateSystemSettings(Request $request)
    {
        foreach ($request->all() as $key => $value) {
            if (is_bool($value)) {
                $value = $value ? 'true' : 'false';
            }
            SystemSetting::updateOrCreate(
                ['key' => $key],
                ['value' => (string) $value]
            );
        }
        return response()->json($this->getSystemSettings()->getData());
    }

    // === PROCTOR FLAGS ===
    public function getProctorFlags()
    {
        return response()->json(ProctorFlag::all());
    }

    public function dismissFlag(Request $request, $id)
    {
        $flag = ProctorFlag::find($id);
        if (!$flag) return response()->json(['message' => 'Not found'], 404);
        $flag->update([
            'dismissed' => true,
            'dismissed_by' => $request->input('dismissed_by', 'admin'),
        ]);
        return response()->json($flag);
    }

    // === QUESTION ANALYTICS ===
    public function getQuestionAnalytics()
    {
        return response()->json(QuestionAnalytic::all());
    }

    // === RESULTS ===
    public function getExamResults()
    {
        return response()->json(ExamResult::all());
    }

    public function getExamResult($id)
    {
        $result = ExamResult::find($id);
        if (!$result) return response()->json(['message' => 'Not found'], 404);
        return response()->json($result);
    }

    // === DASHBOARD DATA ===
    public function getDashboard()
    {
        $totalStudents = Student::count();
        $totalExams = ExamResult::count();
        $passRate = 0;
        if ($totalExams > 0) {
            $passRate = round((ExamResult::where('passed', true)->count() / $totalExams) * 100);
        }
        $avgScore = round(ExamResult::avg('score'));
        $activeSessions = ExamSession::where('status', 'in-progress')->count();
        $scheduledExams = ExamSchedule::where('status', 'scheduled')->count();
        $totalCerts = AwardedCertification::count();
        $flaggedSessions = ProctorFlag::where('dismissed', false)->count();

        $totalQuestions = QuizQuestion::count();

        $weeklyActivity = [
            ['day' => 'Mon', 'exams' => 12, 'students' => 8],
            ['day' => 'Tue', 'exams' => 18, 'students' => 14],
            ['day' => 'Wed', 'exams' => 24, 'students' => 20],
            ['day' => 'Thu', 'exams' => 15, 'students' => 12],
            ['day' => 'Fri', 'exams' => 22, 'students' => 18],
            ['day' => 'Sat', 'exams' => 8, 'students' => 6],
            ['day' => 'Sun', 'exams' => 5, 'students' => 4],
        ];

        $domainPerformance = [
            ['domain' => 'Reconnaissance', 'avgScore' => 74],
            ['domain' => 'Scanning & Enumeration', 'avgScore' => 78],
            ['domain' => 'Exploitation', 'avgScore' => 70],
            ['domain' => 'Web Security', 'avgScore' => 76],
            ['domain' => 'Cryptography & Network', 'avgScore' => 85],
        ];

        $monthlyTrends = [
            ['month' => 'Feb', 'exams' => 45, 'passRate' => 78],
            ['month' => 'Mar', 'exams' => 52, 'passRate' => 82],
            ['month' => 'Apr', 'exams' => 48, 'passRate' => 75],
            ['month' => 'May', 'exams' => 63, 'passRate' => 80],
            ['month' => 'Jun', 'exams' => 58, 'passRate' => 85],
            ['month' => 'Jul', 'exams' => 72, 'passRate' => 88],
        ];

        return response()->json([
            'totalStudents' => $totalStudents,
            'totalExams' => $totalExams,
            'passRate' => $passRate,
            'avgScore' => $avgScore,
            'activeSessions' => $activeSessions,
            'scheduledExams' => $scheduledExams,
            'totalCerts' => $totalCerts,
            'flaggedSessions' => $flaggedSessions,
            'totalQuestions' => $totalQuestions,
            'weeklyActivity' => $weeklyActivity,
            'domainPerformance' => $domainPerformance,
            'monthlyTrends' => $monthlyTrends,
        ]);
    }

    // === AUDIT LOG ===
    public function getAuditLog()
    {
        $logPath = storage_path('app/audit_log.json');
        if (!file_exists($logPath)) {
            return response()->json([]);
        }
        $log = json_decode(file_get_contents($logPath), true);
        return response()->json($log ?? []);
    }

    public function addAuditLog(Request $request)
    {
        $logPath = storage_path('app/audit_log.json');
        $log = [];
        if (file_exists($logPath)) {
            $log = json_decode(file_get_contents($logPath), true) ?? [];
        }
        $entry = [
            'id' => Str::uuid(),
            'action' => $request->input('action'),
            'user' => $request->input('user', 'system'),
            'target' => $request->input('target'),
            'details' => $request->input('details'),
            'timestamp' => now()->toIso8601String(),
        ];
        array_unshift($log, $entry);
        file_put_contents($logPath, json_encode($log, JSON_PRETTY_PRINT));
        return response()->json($entry, 201);
    }

    public function proctorLogin(Request $request)
    {
        $request->validate(['username' => 'required', 'password' => 'required']);
        $user = AdminUser::where('username', $request->username)->first();
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }
        $token = $this->issueToken($user->id, $user->role, 'staff');
        $assignments = ProctorAssignment::where('proctor_id', $user->id)
            ->where('status', 'active')
            ->get();
        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'name' => $user->name,
                'role' => $user->role,
                'assignedStudentIds' => $assignments->pluck('student_id'),
            ],
        ]);
    }

    public function getProctorAssignments(Request $request)
    {
        $proctorId = $request->query('proctor_id');
        $query = ProctorAssignment::query();
        if ($proctorId) {
            $query->where('proctor_id', $proctorId);
        }
        return response()->json($query->latest()->get());
    }

    public function createProctorAssignment(Request $request)
    {
        $request->validate([
            'proctor_id' => 'required',
            'student_id' => 'required',
            'student_name' => 'required',
            'exam_title' => 'required',
            'session_id' => 'required',
        ]);
        $assignment = ProctorAssignment::create([
            'id' => Str::uuid(),
            'proctor_id' => $request->proctor_id,
            'student_id' => $request->student_id,
            'student_name' => $request->student_name,
            'exam_title' => $request->exam_title,
            'session_id' => $request->session_id,
            'status' => 'active',
            'started_at' => now(),
        ]);
        return response()->json($assignment, 201);
    }

    public function updateProctorAssignment(Request $request, $id)
    {
        $assignment = ProctorAssignment::findOrFail($id);
        $assignment->update($request->only(['status']));
        return response()->json($assignment);
    }

    public function getStudentTabs(Request $request, $studentId)
    {
        $this->requireStaff($request);
        $tabs = StudentTab::where('student_id', $studentId)
            ->latest('timestamp')
            ->limit(50)
            ->get();
        return response()->json($tabs);
    }

    public function reportStudentTab(Request $request)
    {
        $request->validate([
            'student_id' => 'required',
            'url' => 'required',
            'title' => 'required',
            'is_suspicious' => 'boolean',
        ]);
        $this->requireStudentOwner($request, $request->student_id);
        $tab = StudentTab::create([
            'student_id' => $request->student_id,
            'url' => $request->url,
            'title' => $request->title,
            'is_suspicious' => $request->boolean('is_suspicious', false),
            'timestamp' => now(),
        ]);
        if ($tab->is_suspicious) {
            ProctorFlag::create([
                'id' => Str::uuid(),
                'session_id' => $request->input('session_id', 'unknown'),
                'student_id' => $request->student_id,
                'student_name' => $request->input('student_name', 'Unknown'),
                'exam_title' => $request->input('exam_title', 'Unknown'),
                'flag_type' => 'suspicious-activity',
                'message' => "Suspicious site opened: {$request->title}",
                'timestamp' => now(),
                'severity' => 'critical',
                'dismissed' => false,
            ]);
        }
        return response()->json($tab, 201);
    }

    public function studentHeartbeat(Request $request)
    {
        $request->validate(['student_id' => 'required']);
        $this->requireStudentOwner($request, $request->student_id);
        $key = "heartbeat_{$request->student_id}";
        $payload = [
            'student_id' => $request->student_id,
            'student_name' => $request->input('student_name'),
            'exam_title' => $request->input('exam_title'),
            'camera_active' => $request->boolean('camera_active', false),
            'violations' => $request->input('violations', 0),
            'timestamp' => now()->toIso8601String(),
        ];
        cache()->put($key, $payload, 60);
        return response()->json(['ok' => true]);
    }

    public function getStudentHeartbeat(Request $request, $studentId)
    {
        $this->requireStaff($request);
        $key = "heartbeat_{$studentId}";
        $payload = cache()->get($key);
        if (!$payload) {
            return response()->json(null, 404);
        }
        return response()->json($payload);
    }

    // === CAMERA FRAMES ===
    public function sendCameraFrame(Request $request)
    {
        $request->validate([
            'student_id' => 'required|string',
            'frame' => 'required|string',
        ]);
        $this->requireStudentOwner($request, $request->student_id);

        $key = "camera_frame_{$request->student_id}";
        $payload = [
            'student_id' => $request->student_id,
            'frame' => $request->frame,
            'timestamp' => now()->toIso8601String(),
        ];
        cache()->put($key, $payload, 30);
        return response()->json(['ok' => true]);
    }

    public function getCameraFrame(Request $request, $studentId)
    {
        $this->requireStaff($request);
        $key = "camera_frame_{$studentId}";
        $payload = cache()->get($key);
        if (!$payload) {
            return response()->json(null, 404);
        }
        return response()->json($payload);
    }

    // === WEBRTC SIGNALING ===
    public function webrtcOffer(Request $request)
    {
        $request->validate([
            'student_id' => 'required|string',
            'offer' => 'required|array',
        ]);
        $this->requireStudentOwner($request, $request->student_id);
        $key = "webrtc_offer_{$request->student_id}";
        $previousOffer = cache()->get($key);
        $isNewStream = !$previousOffer
            || ($previousOffer['offer']['sdp'] ?? null) !== ($request->offer['sdp'] ?? null);

        // A browser refresh creates a fresh peer connection. Do not let its
        // proctor consume the previous connection's answer or ICE candidates.
        // Re-sent offers from the same connection have identical SDP, so they
        // keep the active signaling state intact.
        if ($isNewStream) {
            cache()->forget("webrtc_answer_{$request->student_id}");
            cache()->forget("webrtc_ice_{$request->student_id}_student");
            cache()->forget("webrtc_ice_{$request->student_id}_proctor");
        }
        cache()->put($key, [
            'student_id' => $request->student_id,
            'offer' => $request->offer,
            'timestamp' => now()->toIso8601String(),
        ], 30);
        return response()->json(['ok' => true]);
    }

    public function webrtcGetOffer(Request $request, $studentId)
    {
        $this->requireStaff($request);
        $key = "webrtc_offer_{$studentId}";
        $data = cache()->get($key);
        if (!$data) return response()->json(null, 404);
        return response()->json($data);
    }

    public function webrtcAnswer(Request $request)
    {
        $request->validate([
            'student_id' => 'required|string',
            'answer' => 'required|array',
        ]);
        $this->requireStaff($request);
        $key = "webrtc_answer_{$request->student_id}";
        cache()->put($key, [
            'student_id' => $request->student_id,
            'answer' => $request->answer,
            'timestamp' => now()->toIso8601String(),
        ], 30);
        return response()->json(['ok' => true]);
    }

    public function webrtcGetAnswer(Request $request, $studentId)
    {
        $this->requireStudentOwner($request, $studentId);
        $key = "webrtc_answer_{$studentId}";
        $data = cache()->get($key);
        if (!$data) return response()->json(null, 404);
        return response()->json($data);
    }

    public function webrtcIceCandidate(Request $request)
    {
        $request->validate([
            'student_id' => 'required|string',
            'candidate' => 'required|array',
            'role' => 'required|in:student,proctor',
        ]);
        if ($request->role === 'student') {
            $this->requireStudentOwner($request, $request->student_id);
        } else {
            $this->requireStaff($request);
        }
        $key = "webrtc_ice_{$request->student_id}_{$request->role}";
        $existing = cache()->get($key, []);
        $existing[] = $request->candidate;
        cache()->put($key, $existing, 30);
        return response()->json(['ok' => true]);
    }

    public function webrtcGetIceCandidates(Request $request, $studentId, $role)
    {
        if ($role === 'proctor') {
            $this->requireStudentOwner($request, $studentId);
        } else {
            $this->requireStaff($request);
        }
        $key = "webrtc_ice_{$studentId}_{$role}";
        $candidates = cache()->get($key, []);
        return response()->json($candidates);
    }

    // === STUDENT AUTH ===
    public function studentLogin(Request $request)
    {
        $request->validate([
            'student_id' => 'required|string',
            'password' => 'required|string',
        ]);

        $student = Student::where('id', $request->student_id)
            ->orWhere('email', $request->student_id)
            ->first();

        if (!$student || !Hash::check($request->password, $student->password)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        if ($student->status !== 'active') {
            return response()->json(['error' => 'Account is suspended'], 403);
        }

        $student->update(['last_active' => now()->toIso8601String()]);

        $token = $this->issueToken($student->id, 'student', 'student');

        return response()->json([
            'token' => $token,
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'status' => $student->status,
            ],
        ]);
    }
}
