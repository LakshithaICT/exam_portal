<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentTab extends Model
{
    protected $fillable = [
        'student_id',
        'url',
        'title',
        'is_suspicious',
        'timestamp',
    ];

    protected $casts = [
        'is_suspicious' => 'boolean',
        'timestamp' => 'datetime',
    ];
}
