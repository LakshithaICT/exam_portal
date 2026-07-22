<?php

use App\Http\Controllers\ApiController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [ApiController::class, 'login']);
Route::post('/student/login', [ApiController::class, 'studentLogin'])->name('student.login');
Route::post('/proctor/login', [ApiController::class, 'proctorLogin']);

Route::middleware('token.auth')->group(function () {
    Route::get('/dashboard', [ApiController::class, 'getDashboard']);

    Route::get('/students', [ApiController::class, 'getStudents']);
    Route::get('/students/{id}', [ApiController::class, 'getStudent']);
    Route::post('/students', [ApiController::class, 'createStudent']);
    Route::put('/students/{id}', [ApiController::class, 'updateStudent']);
    Route::delete('/students/{id}', [ApiController::class, 'deleteStudent']);
    Route::post('/students/bulk-update', [ApiController::class, 'bulkUpdateStudents']);

    Route::get('/questions', [ApiController::class, 'getQuestions']);
    Route::get('/questions/{id}', [ApiController::class, 'getQuestion']);
    Route::post('/questions', [ApiController::class, 'createQuestion']);
    Route::put('/questions/{id}', [ApiController::class, 'updateQuestion']);
    Route::delete('/questions/{id}', [ApiController::class, 'deleteQuestion']);
    Route::post('/questions/bulk-delete', [ApiController::class, 'bulkDeleteQuestions']);
    Route::post('/questions/bulk-import', [ApiController::class, 'bulkImportQuestions']);

    Route::get('/schedules', [ApiController::class, 'getSchedules']);
    Route::post('/schedules', [ApiController::class, 'createSchedule']);
    Route::put('/schedules/{id}', [ApiController::class, 'updateSchedule']);
    Route::delete('/schedules/{id}', [ApiController::class, 'deleteSchedule']);

    Route::get('/sessions', [ApiController::class, 'getSessions']);
    Route::put('/sessions/{id}', [ApiController::class, 'updateSession']);

    Route::get('/templates', [ApiController::class, 'getTemplates']);
    Route::post('/templates', [ApiController::class, 'createTemplate']);
    Route::put('/templates/{id}', [ApiController::class, 'updateTemplate']);
    Route::delete('/templates/{id}', [ApiController::class, 'deleteTemplate']);

    Route::get('/certifications', [ApiController::class, 'getCertifications']);
    Route::post('/certifications', [ApiController::class, 'createCertification']);
    Route::put('/certifications/{id}', [ApiController::class, 'updateCertification']);
    Route::delete('/certifications/{id}', [ApiController::class, 'deleteCertification']);
    Route::get('/awarded-certifications', [ApiController::class, 'getAwardedCerts']);
    Route::post('/awarded-certifications', [ApiController::class, 'awardCertification']);
    Route::delete('/awarded-certifications/{id}', [ApiController::class, 'revokeCertification']);

    Route::get('/admin-users', [ApiController::class, 'getAdminUsers']);
    Route::post('/admin-users', [ApiController::class, 'createAdminUser']);
    Route::put('/admin-users/{id}', [ApiController::class, 'updateAdminUser']);
    Route::delete('/admin-users/{id}', [ApiController::class, 'deleteAdminUser']);

    Route::get('/time-policies', [ApiController::class, 'getTimePolicies']);
    Route::post('/time-policies', [ApiController::class, 'createTimePolicy']);
    Route::put('/time-policies/{id}', [ApiController::class, 'updateTimePolicy']);
    Route::delete('/time-policies/{id}', [ApiController::class, 'deleteTimePolicy']);

    Route::get('/settings', [ApiController::class, 'getSystemSettings']);
    Route::put('/settings', [ApiController::class, 'updateSystemSettings']);

    Route::get('/proctor-flags', [ApiController::class, 'getProctorFlags']);
    Route::put('/proctor-flags/{id}/dismiss', [ApiController::class, 'dismissFlag']);

    Route::get('/question-analytics', [ApiController::class, 'getQuestionAnalytics']);

    Route::get('/exam-results', [ApiController::class, 'getExamResults']);
    Route::get('/exam-results/{id}', [ApiController::class, 'getExamResult']);

    Route::get('/audit-log', [ApiController::class, 'getAuditLog']);
    Route::post('/audit-log', [ApiController::class, 'addAuditLog']);

    Route::get('/proctor/assignments', [ApiController::class, 'getProctorAssignments']);
    Route::post('/proctor/assignments', [ApiController::class, 'createProctorAssignment']);
    Route::put('/proctor/assignments/{id}', [ApiController::class, 'updateProctorAssignment']);
    Route::get('/proctor/tabs/{studentId}', [ApiController::class, 'getStudentTabs']);
    Route::post('/proctor/tabs', [ApiController::class, 'reportStudentTab']);
    Route::post('/proctor/heartbeat', [ApiController::class, 'studentHeartbeat']);
    Route::get('/proctor/heartbeat/{studentId}', [ApiController::class, 'getStudentHeartbeat']);
    Route::post('/proctor/camera-frame', [ApiController::class, 'sendCameraFrame']);
    Route::get('/proctor/camera-frame/{studentId}', [ApiController::class, 'getCameraFrame']);

    Route::post('/proctor/webrtc/offer', [ApiController::class, 'webrtcOffer']);
    Route::get('/proctor/webrtc/offer/{studentId}', [ApiController::class, 'webrtcGetOffer']);
    Route::post('/proctor/webrtc/answer', [ApiController::class, 'webrtcAnswer']);
    Route::get('/proctor/webrtc/answer/{studentId}', [ApiController::class, 'webrtcGetAnswer']);
    Route::post('/proctor/webrtc/ice-candidate', [ApiController::class, 'webrtcIceCandidate']);
    Route::get('/proctor/webrtc/ice-candidates/{studentId}/{role}', [ApiController::class, 'webrtcGetIceCandidates']);
});
