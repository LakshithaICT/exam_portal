<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamResult extends Model
{
    protected $fillable = [
        'student_id', 'student_name', 'exam_id', 'exam_title',
        'score', 'passed', 'duration', 'date', 'section_scores', 'answers',
    ];

    protected $casts = [
        'section_scores' => 'array',
        'answers' => 'array',
        'score' => 'integer',
        'duration' => 'integer',
        'passed' => 'boolean',
    ];
}
