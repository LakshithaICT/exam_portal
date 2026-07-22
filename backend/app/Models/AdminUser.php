<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;

class AdminUser extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'username', 'password', 'name', 'role',
        'permissions', 'last_login', 'created_at_date',
    ];

    protected $hidden = ['password'];

    protected $casts = [
        'permissions' => 'array',
    ];

    protected static function booted(): void
    {
        static::creating(function (AdminUser $user) {
            if (!str_starts_with($user->password, '$2y$') && !str_starts_with($user->password, '$2b$')) {
                $user->password = Hash::make($user->password);
            }
        });

        static::updating(function (AdminUser $user) {
            if ($user->isDirty('password') && !str_starts_with($user->password, '$2y$') && !str_starts_with($user->password, '$2b$')) {
                $user->password = Hash::make($user->password);
            }
        });
    }
}
