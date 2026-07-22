<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuestionAnalytic extends Model
{
    protected $fillable = [
        'question_id', 'question_text', 'domain', 'difficulty',
        'times_answered', 'times_correct', 'correct_rate',
        'avg_time_spent', 'discrimination_index', 'answer_distribution',
    ];

    protected $casts = [
        'answer_distribution' => 'array',
        'times_answered' => 'integer',
        'times_correct' => 'integer',
        'correct_rate' => 'float',
        'avg_time_spent' => 'integer',
        'discrimination_index' => 'float',
    ];
}
