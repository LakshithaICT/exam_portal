<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProctorAssignment extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'proctor_id',
        'student_id',
        'student_name',
        'exam_title',
        'session_id',
        'status',
        'started_at',
    ];
}
