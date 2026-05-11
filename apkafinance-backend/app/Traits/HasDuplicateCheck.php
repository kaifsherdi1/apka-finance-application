<?php

namespace App\Traits;

use App\Models\User;

trait HasDuplicateCheck
{
    /**
     * Check if a field value already exists in the users table, including decrypted checking.
     */
    protected function checkDuplicateValue(string $field, string $value, ?int $excludeUserId = null): bool
    {
        // 1. If checking non-encrypted fields, do a fast SQL check
        $nonEncryptedFields = ['email', 'phone', 'bank_account_number'];
        if (in_array($field, $nonEncryptedFields)) {
            return User::where($field, $value)
                ->when($excludeUserId, fn($query) => $query->where('id', '!=', $excludeUserId))
                ->exists();
        }

        // 2. If checking encrypted fields (aadhaar_number, pan_number), we must fetch and decrypt
        if (in_array($field, ['aadhaar_number', 'pan_number'])) {
            $query = User::select('id', 'aadhaar_number', 'pan_number');
            if ($excludeUserId) {
                $query->where('id', '!=', $excludeUserId);
            }
            
            $users = $query->get();

            foreach ($users as $user) {
                if ($field === 'aadhaar_number' && $user->aadhaar_number === $value) {
                    return true;
                }
                if ($field === 'pan_number' && $user->pan_number === $value) {
                    return true;
                }
            }
        }

        return false;
    }
}
