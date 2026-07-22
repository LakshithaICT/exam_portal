<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AwardedCertification extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'cert_id', 'student_id', 'student_name', 'cert_title',
        'awarded_date', 'expires_at', 'score', 'badge_svg',
    ];

    protected $casts = [
        'score' => 'integer',
    ];
}
