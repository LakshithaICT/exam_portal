<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExamTemplate extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'title', 'description', 'exam_type', 'duration_minutes',
        'total_questions', 'passing_score', 'sections',
        'created_at_date', 'updated_at_date',
    ];

    protected $casts = [
        'sections' => 'array',
        'duration_minutes' => 'integer',
        'total_questions' => 'integer',
        'passing_score' => 'integer',
    ];
}
