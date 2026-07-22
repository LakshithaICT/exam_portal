<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QuizQuestion extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'domain', 'question', 'type', 'options',
        'correct_answer', 'difficulty', 'created', 'tags',
    ];

    protected $casts = [
        'options' => 'array',
        'tags' => 'array',
    ];
}
