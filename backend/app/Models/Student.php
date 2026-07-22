<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;

class Student extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'name', 'email', 'password', 'status', 'last_active',
        'exams_taken', 'avg_score', 'join_date',
    ];

    protected $hidden = ['password'];

    protected $casts = [
        'exams_taken' => 'integer',
        'avg_score' => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (Student $student) {
            if ($student->password && !str_starts_with($student->password, '$2y$') && !str_starts_with($student->password, '$2b$')) {
                $student->password = Hash::make($student->password);
            }
        });

        static::updating(function (Student $student) {
            if ($student->isDirty('password') && $student->password && !str_starts_with($student->password, '$2y$') && !str_starts_with($student->password, '$2b$')) {
                $student->password = Hash::make($student->password);
            }
        });
    }
}
