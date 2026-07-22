<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamSchedule extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'title', 'description', 'exam_type', 'scheduled_date',
        'scheduled_time', 'duration_minutes', 'total_questions', 'passing_score',
        'assigned_student_ids', 'assigned_question_ids', 'status',
        'created_by', 'created_at_date',
    ];

    protected $casts = [
        'assigned_student_ids' => 'array',
        'assigned_question_ids' => 'array',
        'duration_minutes' => 'integer',
        'total_questions' => 'integer',
        'passing_score' => 'integer',
    ];
}
