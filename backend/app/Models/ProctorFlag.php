<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProctorFlag extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'session_id', 'student_id', 'student_name', 'exam_title',
        'flag_type', 'message', 'timestamp', 'severity',
        'dismissed', 'dismissed_by',
    ];

    protected $casts = [
        'dismissed' => 'boolean',
    ];
}
