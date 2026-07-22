<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TimePolicy extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'title', 'description', 'exam_type', 'base_duration_minutes',
        'extended_duration_minutes', 'grace_period_minutes',
        'allowed_start_window_minutes', 'auto_submit_on_time_up', 'created_at_date',
    ];

    protected $casts = [
        'base_duration_minutes' => 'integer',
        'extended_duration_minutes' => 'integer',
        'grace_period_minutes' => 'integer',
        'allowed_start_window_minutes' => 'integer',
        'auto_submit_on_time_up' => 'boolean',
    ];
}
