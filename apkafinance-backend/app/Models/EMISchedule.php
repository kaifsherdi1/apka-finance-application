<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EMISchedule extends Model
{
    use HasFactory;

    protected $table = 'emi_schedules';

    protected $fillable = [
        'loan_id',
        'installment_number',
        'due_date',
        'principal_component',
        'interest_component',
        'emi_amount',
        'penalty',
        'status',
        'paid_at',
        'transaction_id',
    ];

    protected $casts = [
        'due_date' => 'date',
        'principal_component' => 'decimal:2',
        'interest_component' => 'decimal:2',
        'emi_amount' => 'decimal:2',
        'penalty' => 'decimal:2',
        'paid_at' => 'datetime',
    ];

    public function loan(): BelongsTo
    {
        return $this->belongsTo(Loan::class);
    }

    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class);
    }
}
