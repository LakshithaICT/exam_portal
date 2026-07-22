<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Certification extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'title', 'description', 'issuer', 'badge_svg',
        'min_passing_score', 'linked_exam_ids', 'validity_days', 'created_at_date',
    ];

    protected $casts = [
        'linked_exam_ids' => 'array',
        'min_passing_score' => 'integer',
        'validity_days' => 'integer',
    ];
}
