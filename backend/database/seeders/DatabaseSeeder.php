<?php

namespace Database\Seeders;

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
use App\Models\QuestionAnalytic;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedAdminUsers();
        $this->seedStudents();
        $this->seedQuizQuestions();
        $this->seedExamResults();
        $this->seedExamSchedules();
        $this->seedExamSessions();
        $this->seedProctorAssignments();
        $this->seedExamTemplates();
        $this->seedCertifications();
        $this->seedAwardedCertifications();
        $this->seedTimePolicies();
        $this->seedSystemSettings();
        $this->seedProctorFlags();
        $this->seedQuestionAnalytics();
    }

    private function seedAdminUsers(): void
    {
        $accounts = [
            ['id' => 'AU-001', 'username' => 'admin', 'password' => 'AdminDemo!2026', 'name' => 'System Administrator', 'role' => 'super-admin', 'permissions' => ['read', 'write', 'delete', 'manage-users', 'manage-questions', 'manage-certifications', 'manage-settings', 'proctor']],
            ['id' => 'AU-002', 'username' => 'proctor', 'password' => 'ProctorDemo!2026', 'name' => 'Exam Proctor', 'role' => 'proctor', 'permissions' => ['read', 'proctor']],
            ['id' => 'AU-003', 'username' => 'editor', 'password' => 'EditorDemo!2026', 'name' => 'Content Editor', 'role' => 'content-editor', 'permissions' => ['read', 'write', 'manage-questions']],
        ];

        foreach ($accounts as $account) {
            AdminUser::updateOrCreate(
                ['id' => $account['id']],
                array_merge($account, ['last_login' => null, 'created_at_date' => now()->toDateString()])
            );
        }
    }

    private function seedStudents(): void
    {
        $students = [
            ['id' => 'S001', 'name' => 'Alice Johnson', 'email' => 'alice@example.com', 'status' => 'active', 'last_active' => '2 min ago', 'exams_taken' => 12, 'avg_score' => 85, 'join_date' => '2025-11-01'],
            ['id' => 'S002', 'name' => 'Bob Smith', 'email' => 'bob@example.com', 'status' => 'active', 'last_active' => '15 min ago', 'exams_taken' => 8, 'avg_score' => 72, 'join_date' => '2025-12-10'],
            ['id' => 'S003', 'name' => 'Charlie Lee', 'email' => 'charlie@example.com', 'status' => 'inactive', 'last_active' => '3 days ago', 'exams_taken' => 5, 'avg_score' => 91, 'join_date' => '2026-01-05'],
            ['id' => 'S004', 'name' => 'Diana Prince', 'email' => 'diana@example.com', 'status' => 'active', 'last_active' => '1 hour ago', 'exams_taken' => 20, 'avg_score' => 94, 'join_date' => '2025-10-15'],
            ['id' => 'S005', 'name' => 'Eve Torres', 'email' => 'eve@example.com', 'status' => 'suspended', 'last_active' => '1 week ago', 'exams_taken' => 3, 'avg_score' => 45, 'join_date' => '2026-02-10'],
            ['id' => 'S006', 'name' => 'Frank Castle', 'email' => 'frank@example.com', 'status' => 'active', 'last_active' => '5 min ago', 'exams_taken' => 15, 'avg_score' => 88, 'join_date' => '2025-09-20'],
            ['id' => 'S007', 'name' => 'Grace Hopper', 'email' => 'grace@example.com', 'status' => 'active', 'last_active' => '30 min ago', 'exams_taken' => 7, 'avg_score' => 96, 'join_date' => '2026-01-20'],
            ['id' => 'S008', 'name' => 'Hank Pym', 'email' => 'hank@example.com', 'status' => 'inactive', 'last_active' => '1 month ago', 'exams_taken' => 2, 'avg_score' => 55, 'join_date' => '2026-03-01'],
            ['id' => 'S014', 'name' => 'Amindya', 'email' => 'amindya@example.com', 'status' => 'active', 'last_active' => 'Never', 'exams_taken' => 0, 'avg_score' => 0, 'join_date' => now()->toDateString()],
            ['id' => 'S009', 'name' => 'Maya Patel', 'email' => 'maya.patel@example.com', 'status' => 'active', 'last_active' => 'Never', 'exams_taken' => 0, 'avg_score' => 0, 'join_date' => '2026-07-22'],
            ['id' => 'S010', 'name' => 'Noah Williams', 'email' => 'noah.williams@example.com', 'status' => 'active', 'last_active' => 'Never', 'exams_taken' => 0, 'avg_score' => 0, 'join_date' => '2026-07-22'],
            ['id' => 'S011', 'name' => 'Olivia Chen', 'email' => 'olivia.chen@example.com', 'status' => 'active', 'last_active' => 'Never', 'exams_taken' => 0, 'avg_score' => 0, 'join_date' => '2026-07-22'],
            ['id' => 'S012', 'name' => 'Ethan Brown', 'email' => 'ethan.brown@example.com', 'status' => 'active', 'last_active' => 'Never', 'exams_taken' => 0, 'avg_score' => 0, 'join_date' => '2026-07-22'],
            ['id' => 'S013', 'name' => 'Sophia Martinez', 'email' => 'sophia.martinez@example.com', 'status' => 'active', 'last_active' => 'Never', 'exams_taken' => 0, 'avg_score' => 0, 'join_date' => '2026-07-22'],
        ];

        foreach ($students as $student) {
            Student::updateOrCreate(
                ['id' => $student['id']],
                array_merge($student, ['password' => 'StudentDemo!2026'])
            );
        }
    }

    private function seedQuizQuestions(): void
    {
        $questions = [
            ['id' => 'Q001', 'domain' => 'Reconnaissance', 'question' => 'Which Nmap scan type sends a SYN packet and waits for a SYN/ACK?', 'type' => 'multiple-choice', 'options' => ['TCP Connect', 'SYN Stealth', 'Ping Sweep', 'UDP Scan'], 'correct_answer' => 'SYN Stealth', 'difficulty' => 'medium', 'created' => '2026-06-01', 'tags' => null],
            ['id' => 'Q002', 'domain' => 'Reconnaissance', 'question' => 'The Harvester is a tool for passive reconnaissance.', 'type' => 'true-false', 'options' => ['True', 'False'], 'correct_answer' => 'True', 'difficulty' => 'easy', 'created' => '2026-06-02', 'tags' => null],
            ['id' => 'Q003', 'domain' => 'Scanning & Enumeration', 'question' => 'Which Nmap flag detects the OS of a target?', 'type' => 'multiple-choice', 'options' => ['-sV', '-O', '-A', '-T4'], 'correct_answer' => '-O', 'difficulty' => 'easy', 'created' => '2026-06-03', 'tags' => null],
            ['id' => 'Q004', 'domain' => 'Scanning & Enumeration', 'question' => 'Which port is associated with SNMP?', 'type' => 'multiple-choice', 'options' => ['143', '161', '443', '3306'], 'correct_answer' => '161', 'difficulty' => 'medium', 'created' => '2026-06-04', 'tags' => null],
            ['id' => 'Q005', 'domain' => 'Exploitation', 'question' => 'What is a reverse shell?', 'type' => 'multiple-choice', 'options' => ['Target connects back to attacker', 'Attacker connects to target', 'Reverse TCP port', 'Byte reversal'], 'correct_answer' => 'Target connects back to attacker', 'difficulty' => 'medium', 'created' => '2026-06-05', 'tags' => null],
            ['id' => 'Q006', 'domain' => 'Exploitation', 'question' => 'Privilege escalation tools include JuicyPotato and PrintNightmare.', 'type' => 'true-false', 'options' => ['True', 'False'], 'correct_answer' => 'True', 'difficulty' => 'hard', 'created' => '2026-06-06', 'tags' => null],
            ['id' => 'Q007', 'domain' => 'Web Security', 'question' => 'What does SQL injection target?', 'type' => 'multiple-choice', 'options' => ['Web server', 'Database layer', 'JavaScript', 'Network firewall'], 'correct_answer' => 'Database layer', 'difficulty' => 'easy', 'created' => '2026-06-07', 'tags' => null],
            ['id' => 'Q008', 'domain' => 'Web Security', 'question' => 'Which HTTP method is used in CSRF attacks?', 'type' => 'multiple-choice', 'options' => ['GET', 'POST', 'PUT', 'DELETE'], 'correct_answer' => 'GET', 'difficulty' => 'medium', 'created' => '2026-06-08', 'tags' => null],
            ['id' => 'Q009', 'domain' => 'Cryptography', 'question' => 'AES-256 is a symmetric encryption algorithm.', 'type' => 'true-false', 'options' => ['True', 'False'], 'correct_answer' => 'True', 'difficulty' => 'easy', 'created' => '2026-06-09', 'tags' => null],
            ['id' => 'Q010', 'domain' => 'Cryptography', 'question' => 'What is the purpose of a digital certificate in PKI?', 'type' => 'multiple-choice', 'options' => ['Encrypt traffic', 'Bind public key to identity', 'Store passwords', 'Prevent DDoS'], 'correct_answer' => 'Bind public key to identity', 'difficulty' => 'medium', 'created' => '2026-06-10', 'tags' => null],
            ['id' => 'Q011', 'domain' => 'Network Security', 'question' => 'Which protocol provides encrypted remote shell access?', 'type' => 'multiple-choice', 'options' => ['Telnet', 'SSH', 'FTP', 'SNMP'], 'correct_answer' => 'SSH', 'difficulty' => 'easy', 'created' => '2026-06-11', 'tags' => null],
            ['id' => 'Q012', 'domain' => 'Network Security', 'question' => 'WPA3 uses SAE handshake.', 'type' => 'true-false', 'options' => ['True', 'False'], 'correct_answer' => 'True', 'difficulty' => 'medium', 'created' => '2026-06-12', 'tags' => null],
            ['id' => 'Q013', 'domain' => 'Reconnaissance', 'question' => 'What is WHOIS lookup used for?', 'type' => 'multiple-choice', 'options' => ['Port scanning', 'Domain registration info', 'Password cracking', 'Traffic analysis'], 'correct_answer' => 'Domain registration info', 'difficulty' => 'easy', 'created' => '2026-06-13', 'tags' => ['OSINT']],
            ['id' => 'Q014', 'domain' => 'Exploitation', 'question' => 'Which Metasploit payload provides an interactive shell on Windows?', 'type' => 'multiple-choice', 'options' => ['reverse_tcp', 'meterpreter', 'bind_shell', 'shell_reverse'], 'correct_answer' => 'meterpreter', 'difficulty' => 'hard', 'created' => '2026-06-14', 'tags' => null],
            ['id' => 'Q015', 'domain' => 'Web Security', 'question' => 'What is XSS?', 'type' => 'multiple-choice', 'options' => ['Cross-Site Scripting', 'XML Scripting', 'XSS Scanning', 'None'], 'correct_answer' => 'Cross-Site Scripting', 'difficulty' => 'easy', 'created' => '2026-06-15', 'tags' => null],
        ];

        foreach ($questions as $q) {
            QuizQuestion::create($q);
        }
    }

    private function seedExamResults(): void
    {
        ExamResult::create([
            'student_id' => 'S001', 'student_name' => 'Alice Johnson', 'exam_id' => 'ceh-practical', 'exam_title' => 'CEH Practical',
            'score' => 88, 'passed' => true, 'duration' => 2800, 'date' => '2026-07-15',
            'section_scores' => [['section' => 'Reconnaissance', 'score' => 90], ['section' => 'Scanning', 'score' => 85], ['section' => 'Exploitation', 'score' => 80], ['section' => 'Web Security', 'score' => 100], ['section' => 'Cryptography', 'score' => 85]],
            'answers' => ['0' => ['chosen' => 'SYN Stealth', 'correct' => 'SYN Stealth', 'correctAnswer' => true], '1' => ['chosen' => 'True', 'correct' => 'True', 'correctAnswer' => true], '2' => ['chosen' => '-O', 'correct' => '-O', 'correctAnswer' => true], '3' => ['chosen' => '161', 'correct' => '161', 'correctAnswer' => true], '4' => ['chosen' => 'Target connects back to attacker', 'correct' => 'Target connects back to attacker', 'correctAnswer' => true], '5' => ['chosen' => 'True', 'correct' => 'True', 'correctAnswer' => true], '6' => ['chosen' => 'Database layer', 'correct' => 'Database layer', 'correctAnswer' => true], '7' => ['chosen' => 'GET', 'correct' => 'GET', 'correctAnswer' => true], '8' => ['chosen' => 'True', 'correct' => 'True', 'correctAnswer' => true], '9' => ['chosen' => 'Bind public key to identity', 'correct' => 'Bind public key to identity', 'correctAnswer' => true]],
        ]);

        ExamResult::create([
            'student_id' => 'S002', 'student_name' => 'Bob Smith', 'exam_id' => 'ceh-practical', 'exam_title' => 'CEH Practical',
            'score' => 72, 'passed' => true, 'duration' => 3400, 'date' => '2026-07-14',
            'section_scores' => [['section' => 'Reconnaissance', 'score' => 60], ['section' => 'Scanning', 'score' => 80], ['section' => 'Exploitation', 'score' => 60], ['section' => 'Web Security', 'score' => 80], ['section' => 'Cryptography', 'score' => 80]],
            'answers' => ['0' => ['chosen' => 'TCP Connect', 'correct' => 'SYN Stealth', 'correctAnswer' => false], '1' => ['chosen' => 'True', 'correct' => 'True', 'correctAnswer' => true], '2' => ['chosen' => '-O', 'correct' => '-O', 'correctAnswer' => true], '3' => ['chosen' => '161', 'correct' => '161', 'correctAnswer' => true], '4' => ['chosen' => 'Target connects back to attacker', 'correct' => 'Target connects back to attacker', 'correctAnswer' => true], '5' => ['chosen' => 'True', 'correct' => 'True', 'correctAnswer' => true], '6' => ['chosen' => 'Database layer', 'correct' => 'Database layer', 'correctAnswer' => true], '7' => ['chosen' => 'GET', 'correct' => 'GET', 'correctAnswer' => true], '8' => ['chosen' => 'True', 'correct' => 'True', 'correctAnswer' => true], '9' => ['chosen' => 'Encrypt traffic', 'correct' => 'Bind public key to identity', 'correctAnswer' => false]],
        ]);

        ExamResult::create([
            'student_id' => 'S004', 'student_name' => 'Diana Prince', 'exam_id' => 'ceh-practical', 'exam_title' => 'CEH Practical',
            'score' => 96, 'passed' => true, 'duration' => 1800, 'date' => '2026-07-13',
            'section_scores' => [['section' => 'Reconnaissance', 'score' => 100], ['section' => 'Scanning', 'score' => 100], ['section' => 'Exploitation', 'score' => 80], ['section' => 'Web Security', 'score' => 100], ['section' => 'Cryptography', 'score' => 100]],
            'answers' => ['0' => ['chosen' => 'SYN Stealth', 'correct' => 'SYN Stealth', 'correctAnswer' => true], '1' => ['chosen' => 'True', 'correct' => 'True', 'correctAnswer' => true], '2' => ['chosen' => '-O', 'correct' => '-O', 'correctAnswer' => true], '3' => ['chosen' => '161', 'correct' => '161', 'correctAnswer' => true], '4' => ['chosen' => 'Target connects back to attacker', 'correct' => 'Target connects back to attacker', 'correctAnswer' => true], '5' => ['chosen' => 'True', 'correct' => 'True', 'correctAnswer' => true], '6' => ['chosen' => 'Database layer', 'correct' => 'Database layer', 'correctAnswer' => true], '7' => ['chosen' => 'POST', 'correct' => 'GET', 'correctAnswer' => false], '8' => ['chosen' => 'True', 'correct' => 'True', 'correctAnswer' => true], '9' => ['chosen' => 'Bind public key to identity', 'correct' => 'Bind public key to identity', 'correctAnswer' => true]],
        ]);

        ExamResult::create([
            'student_id' => 'S006', 'student_name' => 'Frank Castle', 'exam_id' => 'ceh-practical', 'exam_title' => 'CEH Practical',
            'score' => 80, 'passed' => true, 'duration' => 3100, 'date' => '2026-07-12',
            'section_scores' => [['section' => 'Reconnaissance', 'score' => 80], ['section' => 'Scanning', 'score' => 60], ['section' => 'Exploitation', 'score' => 80], ['section' => 'Web Security', 'score' => 80], ['section' => 'Cryptography', 'score' => 100]],
            'answers' => null,
        ]);

        ExamResult::create([
            'student_id' => 'S005', 'student_name' => 'Eve Torres', 'exam_id' => 'ceh-practical', 'exam_title' => 'CEH Practical',
            'score' => 45, 'passed' => false, 'duration' => 2700, 'date' => '2026-07-10',
            'section_scores' => [['section' => 'Reconnaissance', 'score' => 40], ['section' => 'Scanning', 'score' => 40], ['section' => 'Exploitation', 'score' => 60], ['section' => 'Web Security', 'score' => 20], ['section' => 'Cryptography', 'score' => 65]],
            'answers' => null,
        ]);

        ExamResult::create([
            'student_id' => 'S007', 'student_name' => 'Grace Hopper', 'exam_id' => 'ceh-practical', 'exam_title' => 'CEH Practical',
            'score' => 92, 'passed' => true, 'duration' => 2200, 'date' => '2026-07-09',
            'section_scores' => [['section' => 'Reconnaissance', 'score' => 100], ['section' => 'Scanning', 'score' => 100], ['section' => 'Exploitation', 'score' => 80], ['section' => 'Web Security', 'score' => 80], ['section' => 'Cryptography', 'score' => 100]],
            'answers' => null,
        ]);

        ExamResult::create([
            'student_id' => 'S008', 'student_name' => 'Hank Pym', 'exam_id' => 'ceh-practical', 'exam_title' => 'CEH Practical',
            'score' => 55, 'passed' => false, 'duration' => 3200, 'date' => '2026-07-08',
            'section_scores' => [['section' => 'Reconnaissance', 'score' => 40], ['section' => 'Scanning', 'score' => 60], ['section' => 'Exploitation', 'score' => 40], ['section' => 'Web Security', 'score' => 60], ['section' => 'Cryptography', 'score' => 75]],
            'answers' => null,
        ]);

        ExamResult::create([
            'student_id' => 'S003', 'student_name' => 'Charlie Lee', 'exam_id' => 'ceh-practical', 'exam_title' => 'CEH Practical',
            'score' => 91, 'passed' => true, 'duration' => 2400, 'date' => '2026-07-06',
            'section_scores' => [['section' => 'Reconnaissance', 'score' => 80], ['section' => 'Scanning', 'score' => 100], ['section' => 'Exploitation', 'score' => 100], ['section' => 'Web Security', 'score' => 80], ['section' => 'Cryptography', 'score' => 95]],
            'answers' => null,
        ]);
    }

    private function seedExamSchedules(): void
    {
        ExamSchedule::create([
            'id' => 'SCH-001',
            'title' => 'CEH Practical - July Batch',
            'description' => 'Certified Ethical Hacker practical exam for July cohort',
            'exam_type' => 'CEH Practical',
            'scheduled_date' => '2026-07-25',
            'scheduled_time' => '09:00',
            'duration_minutes' => 60,
            'total_questions' => 25,
            'passing_score' => 70,
            'assigned_student_ids' => ['S001', 'S002', 'S004', 'S006', 'S007'],
            'assigned_question_ids' => ['Q001', 'Q003', 'Q005', 'Q007', 'Q009', 'Q011', 'Q013', 'Q015'],
            'status' => 'scheduled',
            'created_by' => 'admin',
            'created_at_date' => '2026-07-01',
        ]);

        ExamSchedule::create([
            'id' => 'SCH-002',
            'title' => 'Web Security Assessment',
            'description' => 'Focused exam on OWASP Top 10 and web exploitation',
            'exam_type' => 'Web Security',
            'scheduled_date' => '2026-07-28',
            'scheduled_time' => '14:00',
            'duration_minutes' => 45,
            'total_questions' => 15,
            'passing_score' => 75,
            'assigned_student_ids' => ['S001', 'S003', 'S006', 'S008'],
            'assigned_question_ids' => ['Q007', 'Q008', 'Q015'],
            'status' => 'scheduled',
            'created_by' => 'admin',
            'created_at_date' => '2026-07-05',
        ]);

        ExamSchedule::create([
            'id' => 'SCH-003',
            'title' => 'Reconnaissance Skills Test',
            'description' => 'Quick assessment on reconnaissance techniques',
            'exam_type' => 'Reconnaissance',
            'scheduled_date' => '2026-07-20',
            'scheduled_time' => '10:30',
            'duration_minutes' => 30,
            'total_questions' => 10,
            'passing_score' => 60,
            'assigned_student_ids' => ['S002', 'S004', 'S007'],
            'assigned_question_ids' => ['Q001', 'Q002', 'Q013'],
            'status' => 'completed',
            'created_by' => 'admin',
            'created_at_date' => '2026-06-20',
        ]);
    }

    private function seedExamSessions(): void
    {
        ExamSession::create([
            'id' => 'SES-001', 'schedule_id' => 'SCH-003', 'exam_title' => 'Reconnaissance Skills Test',
            'student_id' => 'S002', 'student_name' => 'Bob Smith', 'status' => 'completed',
            'score' => 70, 'passed' => true, 'started_at' => '2026-07-20T10:30:00',
            'completed_at' => '2026-07-20T11:00:00', 'duration' => 1800, 'answers' => (object) [], 'flags' => null, 'warnings' => 0,
        ]);

        ExamSession::create([
            'id' => 'SES-002', 'schedule_id' => 'SCH-003', 'exam_title' => 'Reconnaissance Skills Test',
            'student_id' => 'S004', 'student_name' => 'Diana Prince', 'status' => 'completed',
            'score' => 100, 'passed' => true, 'started_at' => '2026-07-20T10:30:00',
            'completed_at' => '2026-07-20T10:50:00', 'duration' => 1200, 'answers' => (object) [], 'flags' => null, 'warnings' => 0,
        ]);

        ExamSession::create([
            'id' => 'SES-003', 'schedule_id' => 'SCH-001', 'exam_title' => 'CEH Practical - July Batch',
            'student_id' => 'S001', 'student_name' => 'Alice Johnson', 'status' => 'in-progress',
            'score' => null, 'passed' => null, 'started_at' => '2026-07-21T09:00:00',
            'completed_at' => null, 'duration' => null, 'answers' => (object) [], 'flags' => [], 'warnings' => 0,
        ]);

        ExamSession::create([
            'id' => 'SES-004', 'schedule_id' => 'SCH-001', 'exam_title' => 'CEH Practical - July Batch',
            'student_id' => 'S007', 'student_name' => 'Grace Hopper', 'status' => 'not-started',
            'score' => null, 'passed' => null, 'started_at' => null,
            'completed_at' => null, 'duration' => null, 'answers' => (object) [], 'flags' => [], 'warnings' => 0,
        ]);

        ExamSession::create([
            'id' => 'SES-005', 'schedule_id' => 'SCH-001', 'exam_title' => 'CEH Practical - July Batch',
            'student_id' => 'S004', 'student_name' => 'Diana Prince', 'status' => 'in-progress',
            'score' => null, 'passed' => null, 'started_at' => '2026-07-21T09:05:00',
            'completed_at' => null, 'duration' => null, 'answers' => (object) [],
            'flags' => [['questionIndex' => 2, 'reason' => 'Tab switch detected', 'timestamp' => '2026-07-21T09:12:00', 'severity' => 'high']],
            'warnings' => 1,
        ]);
    }

    private function seedProctorAssignments(): void
    {
        $assignments = [
            ['id' => 'PA-001', 'proctor_id' => 'AU-002', 'student_id' => 'S001', 'student_name' => 'Alice Johnson', 'exam_title' => 'CEH Practical - July Batch', 'session_id' => 'SES-003', 'status' => 'active', 'started_at' => '2026-07-21T09:00:00'],
            ['id' => 'PA-002', 'proctor_id' => 'AU-002', 'student_id' => 'S004', 'student_name' => 'Diana Prince', 'exam_title' => 'CEH Practical - July Batch', 'session_id' => 'SES-005', 'status' => 'active', 'started_at' => '2026-07-21T09:05:00'],
            ['id' => 'PA-003', 'proctor_id' => 'AU-002', 'student_id' => 'S007', 'student_name' => 'Grace Hopper', 'exam_title' => 'CEH Practical - July Batch', 'session_id' => 'SES-004', 'status' => 'active', 'started_at' => '2026-07-21T09:15:00'],
        ];

        foreach ($assignments as $assignment) {
            ProctorAssignment::updateOrCreate(['id' => $assignment['id']], $assignment);
        }
    }

    private function seedExamTemplates(): void
    {
        ExamTemplate::create([
            'id' => 'TMP-001',
            'title' => 'CEH Practical Standard',
            'description' => 'Standard CEH Practical exam template with all core domains',
            'exam_type' => 'CEH Practical',
            'duration_minutes' => 60,
            'total_questions' => 25,
            'passing_score' => 70,
            'sections' => [
                ['id' => 'TSEC-001', 'title' => 'Reconnaissance', 'description' => 'Information gathering techniques', 'domain' => 'Reconnaissance', 'poolSize' => 5, 'questionsToSelect' => 3, 'assignedQuestionIds' => ['Q001', 'Q002', 'Q013']],
                ['id' => 'TSEC-002', 'title' => 'Scanning & Enumeration', 'description' => 'Network scanning and service enumeration', 'domain' => 'Scanning & Enumeration', 'poolSize' => 4, 'questionsToSelect' => 2, 'assignedQuestionIds' => ['Q003', 'Q004']],
                ['id' => 'TSEC-003', 'title' => 'Exploitation', 'description' => 'Vulnerability exploitation techniques', 'domain' => 'Exploitation', 'poolSize' => 5, 'questionsToSelect' => 3, 'assignedQuestionIds' => ['Q005', 'Q006', 'Q014']],
            ],
            'created_at_date' => '2026-06-01',
            'updated_at_date' => '2026-07-01',
        ]);

        ExamTemplate::create([
            'id' => 'TMP-002',
            'title' => 'Web Security Assessment',
            'description' => 'OWASP-focused web security evaluation',
            'exam_type' => 'Web Security',
            'duration_minutes' => 45,
            'total_questions' => 15,
            'passing_score' => 75,
            'sections' => [
                ['id' => 'TSEC-004', 'title' => 'Web Fundamentals', 'description' => 'Core web security concepts', 'domain' => 'Web Security', 'poolSize' => 5, 'questionsToSelect' => 3, 'assignedQuestionIds' => ['Q007', 'Q008', 'Q015']],
            ],
            'created_at_date' => '2026-06-15',
            'updated_at_date' => '2026-07-05',
        ]);
    }

    private function seedCertifications(): void
    {
        Certification::create([
            'id' => 'CERT-001',
            'title' => 'Certified Ethical Hacker',
            'description' => 'Industry-standard certification for ethical hacking and penetration testing',
            'issuer' => 'VulnHat',
            'badge_svg' => '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00ff41" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00ff41" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00ff41" font-size="10" font-weight="bold">CEH</text></svg>',
            'min_passing_score' => 70,
            'linked_exam_ids' => ['ceh-practical'],
            'validity_days' => 1095,
            'created_at_date' => '2026-01-01',
        ]);

        Certification::create([
            'id' => 'CERT-002',
            'title' => 'Web Security Specialist',
            'description' => 'Specialized certification in web application security',
            'issuer' => 'VulnHat',
            'badge_svg' => '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00d4ff" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00d4ff" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00d4ff" font-size="8" font-weight="bold">WSS</text></svg>',
            'min_passing_score' => 75,
            'linked_exam_ids' => ['web-security'],
            'validity_days' => 730,
            'created_at_date' => '2026-02-01',
        ]);
    }

    private function seedAwardedCertifications(): void
    {
        AwardedCertification::create([
            'id' => 'AC-001', 'cert_id' => 'CERT-001', 'student_id' => 'S001', 'student_name' => 'Alice Johnson',
            'cert_title' => 'Certified Ethical Hacker', 'awarded_date' => '2026-07-15', 'expires_at' => '2029-07-15',
            'score' => 88, 'badge_svg' => '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00ff41" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00ff41" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00ff41" font-size="10" font-weight="bold">CEH</text></svg>',
        ]);

        AwardedCertification::create([
            'id' => 'AC-002', 'cert_id' => 'CERT-001', 'student_id' => 'S004', 'student_name' => 'Diana Prince',
            'cert_title' => 'Certified Ethical Hacker', 'awarded_date' => '2026-07-13', 'expires_at' => '2029-07-13',
            'score' => 96, 'badge_svg' => '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00ff41" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00ff41" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00ff41" font-size="10" font-weight="bold">CEH</text></svg>',
        ]);

        AwardedCertification::create([
            'id' => 'AC-003', 'cert_id' => 'CERT-001', 'student_id' => 'S006', 'student_name' => 'Frank Castle',
            'cert_title' => 'Certified Ethical Hacker', 'awarded_date' => '2026-07-12', 'expires_at' => '2029-07-12',
            'score' => 80, 'badge_svg' => '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#00ff41" opacity="0.15"/><circle cx="50" cy="50" r="35" fill="none" stroke="#00ff41" stroke-width="2"/><text x="50" y="55" text-anchor="middle" fill="#00ff41" font-size="10" font-weight="bold">CEH</text></svg>',
        ]);
    }

    private function seedTimePolicies(): void
    {
        TimePolicy::create([
            'id' => 'TP-001', 'title' => 'Standard CEH Policy', 'description' => 'Default time policy for CEH Practical exams',
            'exam_type' => 'CEH Practical', 'base_duration_minutes' => 60, 'extended_duration_minutes' => 90,
            'grace_period_minutes' => 5, 'allowed_start_window_minutes' => 30, 'auto_submit_on_time_up' => true,
            'created_at_date' => '2026-01-01',
        ]);

        TimePolicy::create([
            'id' => 'TP-002', 'title' => 'Web Security Policy', 'description' => 'Time policy for web security assessments',
            'exam_type' => 'Web Security', 'base_duration_minutes' => 45, 'extended_duration_minutes' => null,
            'grace_period_minutes' => 3, 'allowed_start_window_minutes' => 15, 'auto_submit_on_time_up' => true,
            'created_at_date' => '2026-02-01',
        ]);

        TimePolicy::create([
            'id' => 'TP-003', 'title' => 'Reconnaissance Quick Test', 'description' => 'Quick assessment time policy',
            'exam_type' => 'Reconnaissance', 'base_duration_minutes' => 30, 'extended_duration_minutes' => 45,
            'grace_period_minutes' => 2, 'allowed_start_window_minutes' => 10, 'auto_submit_on_time_up' => true,
            'created_at_date' => '2026-03-01',
        ]);
    }

    private function seedSystemSettings(): void
    {
        $settings = [
            'allowRegistration' => 'true',
            'maintenanceMode' => 'false',
            'defaultPassingScore' => '70',
            'sessionTimeoutMinutes' => '120',
            'maxLoginAttempts' => '5',
            'auditLogRetentionDays' => '365',
            'emailNotifications' => 'true',
            'defaultLanguage' => 'en',
        ];

        foreach ($settings as $key => $value) {
            SystemSetting::create(['key' => $key, 'value' => $value]);
        }
    }

    private function seedProctorFlags(): void
    {
        ProctorFlag::create([
            'id' => 'PF-001', 'session_id' => 'SES-003', 'student_id' => 'S001', 'student_name' => 'Alice Johnson',
            'exam_title' => 'CEH Practical - July Batch', 'flag_type' => 'tab-switch',
            'message' => 'Student switched away from exam tab', 'timestamp' => '2026-07-21T09:12:00',
            'severity' => 'high', 'dismissed' => false, 'dismissed_by' => null,
        ]);

        ProctorFlag::create([
            'id' => 'PF-002', 'session_id' => 'SES-003', 'student_id' => 'S001', 'student_name' => 'Alice Johnson',
            'exam_title' => 'CEH Practical - July Batch', 'flag_type' => 'idle-timeout',
            'message' => 'Student inactive for 5+ minutes', 'timestamp' => '2026-07-21T09:20:00',
            'severity' => 'medium', 'dismissed' => false, 'dismissed_by' => null,
        ]);
    }

    private function seedQuestionAnalytics(): void
    {
        QuestionAnalytic::create([
            'question_id' => 'Q001', 'question_text' => 'Which Nmap scan type sends a SYN packet and waits for a SYN/ACK?',
            'domain' => 'Reconnaissance', 'difficulty' => 'medium', 'times_answered' => 8, 'times_correct' => 6,
            'correct_rate' => 75, 'avg_time_spent' => 45, 'discrimination_index' => 0.6,
            'answer_distribution' => [['answer' => 'TCP Connect', 'count' => 1], ['answer' => 'SYN Stealth', 'count' => 6], ['answer' => 'Ping Sweep', 'count' => 1], ['answer' => 'UDP Scan', 'count' => 0]],
        ]);

        QuestionAnalytic::create([
            'question_id' => 'Q002', 'question_text' => 'The Harvester is a tool for passive reconnaissance.',
            'domain' => 'Reconnaissance', 'difficulty' => 'easy', 'times_answered' => 8, 'times_correct' => 8,
            'correct_rate' => 100, 'avg_time_spent' => 20, 'discrimination_index' => 0.0,
            'answer_distribution' => [['answer' => 'True', 'count' => 8], ['answer' => 'False', 'count' => 0]],
        ]);

        QuestionAnalytic::create([
            'question_id' => 'Q005', 'question_text' => 'What is a reverse shell?',
            'domain' => 'Exploitation', 'difficulty' => 'medium', 'times_answered' => 8, 'times_correct' => 5,
            'correct_rate' => 62.5, 'avg_time_spent' => 55, 'discrimination_index' => 0.7,
            'answer_distribution' => [['answer' => 'Target connects back to attacker', 'count' => 5], ['answer' => 'Attacker connects to target', 'count' => 2], ['answer' => 'Reverse TCP port', 'count' => 1], ['answer' => 'Byte reversal', 'count' => 0]],
        ]);

        QuestionAnalytic::create([
            'question_id' => 'Q007', 'question_text' => 'What does SQL injection target?',
            'domain' => 'Web Security', 'difficulty' => 'easy', 'times_answered' => 8, 'times_correct' => 7,
            'correct_rate' => 87.5, 'avg_time_spent' => 30, 'discrimination_index' => 0.4,
            'answer_distribution' => [['answer' => 'Web server', 'count' => 0], ['answer' => 'Database layer', 'count' => 7], ['answer' => 'JavaScript', 'count' => 1], ['answer' => 'Network firewall', 'count' => 0]],
        ]);

        QuestionAnalytic::create([
            'question_id' => 'Q010', 'question_text' => 'What is the purpose of a digital certificate in PKI?',
            'domain' => 'Cryptography', 'difficulty' => 'medium', 'times_answered' => 8, 'times_correct' => 4,
            'correct_rate' => 50, 'avg_time_spent' => 60, 'discrimination_index' => 0.8,
            'answer_distribution' => [['answer' => 'Encrypt traffic', 'count' => 3], ['answer' => 'Bind public key to identity', 'count' => 4], ['answer' => 'Store passwords', 'count' => 1], ['answer' => 'Prevent DDoS', 'count' => 0]],
        ]);
    }
}
