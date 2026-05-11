<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'phone',
        'password',
        'role',
        'date_of_birth',
        'gender',
        'aadhaar_number',
        'pan_number',
        'bank_name',
        'bank_account_number',
        'ifsc_code',
        'account_type',
        'salary',
        'credit_score',
        'address_line_1',
        'address_line_2',
        'city',
        'state',
        'country',
        'postal_code',
        'occupation',
        'company_name',
        'transaction_limit',
        'kyc_status'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'date_of_birth' => 'date',
            'salary' => 'decimal:2',
            'transaction_limit' => 'decimal:2',
            // Sensitive fields encrypted automatically in DB
            'aadhaar_number' => 'encrypted',
            'pan_number' => 'encrypted',
        ];
    }

    /**
     * Checks if the user has a specific role.
     */
    public function hasRole(string|array $roles): bool
    {
        if (is_array($roles)) {
            return in_array($this->role, $roles);
        }
        return $this->role === $roles;
    }

    /**
     * Relationships
     */
    public function accounts(): HasMany
    {
        return $this->hasMany(Account::class);
    }

    public function account(): HasOne
    {
        return $this->hasOne(Account::class)->where('is_active', true);
    }

    public function loans(): HasMany
    {
        return $this->hasMany(Loan::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function kycDocuments(): HasMany
    {
        return $this->hasMany(KYCDocument::class);
    }

    public function creditScores(): HasMany
    {
        return $this->hasMany(CreditScore::class);
    }
}
