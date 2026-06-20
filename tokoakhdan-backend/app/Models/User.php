<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // 1. PASTIKAN IMPORT INI ADA

class User extends Authenticatable
{
    // 2. PASTIKAN HasApiTokens DIMASUKKAN DI SINI
    use HasApiTokens, HasFactory, Notifiable; 

    protected $table = 'user'; // Sesuai kesepakatan nama tabel tunggal

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];
}