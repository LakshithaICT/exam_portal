<?php

namespace Database\Seeders;

use App\Models\AdminUser;
use App\Models\ProctorAssignment;
use App\Models\Student;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoAccountSeeder extends Seeder
{
    public function run(): void
    {
        $staffAccounts = [
            ['id' => 'AU-001', 'username' => 'admin', 'password' => 'AdminDemo!2026', 'name' => 'System Administrator', 'role' => 'super-admin', 'permissions' => ['read', 'write', 'delete', 'manage-users', 'manage-questions', 'manage-certifications', 'manage-settings', 'proctor']],
            ['id' => 'AU-002', 'username' => 'proctor', 'password' => 'ProctorDemo!2026', 'name' => 'Exam Proctor', 'role' => 'proctor', 'permissions' => ['read', 'proctor']],
            ['id' => 'AU-003', 'username' => 'editor', 'password' => 'EditorDemo!2026', 'name' => 'Content Editor', 'role' => 'content-editor', 'permissions' => ['read', 'write', 'manage-questions']],
        ];

        foreach ($staffAccounts as $account) {
            AdminUser::updateOrCreate(
                ['id' => $account['id']],
                array_merge($account, ['last_login' => null, 'created_at_date' => now()->toDateString()])
            );
        }

        foreach (['S001', 'S002', 'S003', 'S004', 'S005', 'S006', 'S007', 'S008'] as $studentId) {
            Student::where('id', $studentId)->update(['password' => Hash::make('StudentDemo!2026')]);
        }

        Student::updateOrCreate(
            ['id' => 'S014'],
            [
                'name' => 'Amindya',
                'email' => 'amindya@example.com',
                'password' => Hash::make('StudentDemo!2026'),
                'status' => 'active',
                'last_active' => 'Never',
                'exams_taken' => 0,
                'avg_score' => 0,
                'join_date' => now()->toDateString(),
            ]
        );

        $additionalStudents = [
            ['id' => 'S009', 'name' => 'Maya Patel', 'email' => 'maya.patel@example.com'],
            ['id' => 'S010', 'name' => 'Noah Williams', 'email' => 'noah.williams@example.com'],
            ['id' => 'S011', 'name' => 'Olivia Chen', 'email' => 'olivia.chen@example.com'],
            ['id' => 'S012', 'name' => 'Ethan Brown', 'email' => 'ethan.brown@example.com'],
            ['id' => 'S013', 'name' => 'Sophia Martinez', 'email' => 'sophia.martinez@example.com'],
        ];

        foreach ($additionalStudents as $student) {
            Student::updateOrCreate(
                ['id' => $student['id']],
                array_merge($student, [
                    'password' => Hash::make('StudentDemo!2026'),
                    'status' => 'active',
                    'last_active' => 'Never',
                    'exams_taken' => 0,
                    'avg_score' => 0,
                    'join_date' => '2026-07-22',
                ])
            );
        }

        $assignments = [
            ['id' => 'PA-001', 'proctor_id' => 'AU-002', 'student_id' => 'S001', 'student_name' => 'Alice Johnson', 'exam_title' => 'CEH Practical - July Batch', 'session_id' => 'SES-003', 'status' => 'active', 'started_at' => '2026-07-21T09:00:00'],
            ['id' => 'PA-002', 'proctor_id' => 'AU-002', 'student_id' => 'S004', 'student_name' => 'Diana Prince', 'exam_title' => 'CEH Practical - July Batch', 'session_id' => 'SES-005', 'status' => 'active', 'started_at' => '2026-07-21T09:05:00'],
            ['id' => 'PA-003', 'proctor_id' => 'AU-002', 'student_id' => 'S007', 'student_name' => 'Grace Hopper', 'exam_title' => 'CEH Practical - July Batch', 'session_id' => 'SES-004', 'status' => 'active', 'started_at' => '2026-07-21T09:15:00'],
        ];

        foreach ($assignments as $assignment) {
            ProctorAssignment::updateOrCreate(['id' => $assignment['id']], $assignment);
        }
    }
}
