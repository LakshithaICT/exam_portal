<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamSession extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'schedule_id', 'exam_title', 'student_id', 'student_name',
        'status', 'score', 'passed', 'started_at', 'completed_at',
        'duration', 'answers', 'flags', 'warnings',
    ];

    protected $casts = [
        'answers' => 'array',
        'flags' => 'array',
        'score' => 'integer',
        'duration' => 'integer',
        'passed' => 'boolean',
        'warnings' => 'integer',
    ];
}
