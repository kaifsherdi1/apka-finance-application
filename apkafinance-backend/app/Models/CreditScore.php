<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CreditScore extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'score',
        'grade',
        'factors',
        'evaluated_at',
    ];

    protected $casts = [
        'factors' => 'array',
        'evaluated_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
