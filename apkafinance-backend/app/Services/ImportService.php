<?php

namespace App\Services;

use App\Models\User;
use App\Models\Account;
use App\Traits\HasDuplicateCheck;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Exception;

class ImportService
{
    use HasDuplicateCheck;

    /**
     * Validate and preview a CSV file content.
     */
    public function previewCSV(string $csvContent): array
    {
        $rows = array_map('str_getcsv', explode("\n", trim($csvContent)));
        if (count($rows) <= 1) {
            return ['success' => false, 'message' => 'The uploaded CSV file is empty or missing headers.', 'data' => []];
        }

        $headers = array_map('trim', $rows[0]);
        unset($rows[0]); // Remove headers row

        $previewData = [];
        $isValid = true;
        $totalRows = 0;

        foreach ($rows as $index => $row) {
            if (empty($row) || count($row) < count($headers)) {
                continue;
            }

            $totalRows++;
            $data = array_combine($headers, array_map('trim', $row));

            $errors = [];

            // 1. Validate fields
            if (empty($data['name'])) {
                $errors['name'] = 'Full Name is required.';
            }
            
            if (empty($data['email']) || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
                $errors['email'] = 'A valid email address is required.';
            } elseif ($this->checkDuplicateValue('email', $data['email'])) {
                $errors['email'] = 'Email already exists.';
            }

            if (empty($data['phone'])) {
                $errors['phone'] = 'Phone number is required.';
            } elseif ($this->checkDuplicateValue('phone', $data['phone'])) {
                $errors['phone'] = 'Phone number already exists.';
            }

            if (empty($data['pan_number'])) {
                $errors['pan_number'] = 'PAN number is required.';
            } elseif ($this->checkDuplicateValue('pan_number', $data['pan_number'])) {
                $errors['pan_number'] = 'PAN number already exists.';
            }

            if (empty($data['aadhaar_number'])) {
                $errors['aadhaar_number'] = 'Aadhaar number is required.';
            } elseif ($this->checkDuplicateValue('aadhaar_number', $data['aadhaar_number'])) {
                $errors['aadhaar_number'] = 'Aadhaar number already exists.';
            }

            if (!empty($errors)) {
                $isValid = false;
            }

            $previewData[] = [
                'row_index' => $index,
                'data' => $data,
                'errors' => $errors,
                'is_valid' => empty($errors),
            ];
        }

        return [
            'success' => true,
            'is_valid' => $isValid,
            'total_records' => $totalRows,
            'records' => $previewData,
        ];
    }

    /**
     * Import validated CSV data rows and establish bank accounts.
     */
    public function importCSV(array $records): int
    {
        $importedCount = 0;

        DB::transaction(function () use ($records, &$importedCount) {
            foreach ($records as $record) {
                // Double-safety duplicate check before save
                if (
                    $this->checkDuplicateValue('email', $record['email']) ||
                    $this->checkDuplicateValue('phone', $record['phone']) ||
                    $this->checkDuplicateValue('aadhaar_number', $record['aadhaar_number']) ||
                    $this->checkDuplicateValue('pan_number', $record['pan_number'])
                ) {
                    continue; // Skip duplicates silently on final import
                }

                // 1. Create User
                $user = User::create([
                    'name' => $record['name'],
                    'email' => $record['email'],
                    'phone' => $record['phone'],
                    'password' => Hash::make($record['password'] ?? 'User@123'), // Default safe pass
                    'role' => $record['role'] ?? 'user',
                    'gender' => $record['gender'] ?? 'Male',
                    'date_of_birth' => $record['date_of_birth'] ?? '1995-01-01',
                    'aadhaar_number' => $record['aadhaar_number'],
                    'pan_number' => $record['pan_number'],
                    'bank_name' => $record['bank_name'] ?? 'ApkaFinance Bank',
                    'bank_account_number' => $record['bank_account_number'] ?? $this->generateAccountNumber(),
                    'ifsc_code' => $record['ifsc_code'] ?? 'APKA0001234',
                    'account_type' => $record['account_type'] ?? 'Savings',
                    'salary' => floatval($record['salary'] ?? 35000),
                    'credit_score' => intval($record['credit_score'] ?? 720),
                    'city' => $record['city'] ?? 'Mumbai',
                    'state' => $record['state'] ?? 'Maharashtra',
                    'country' => $record['country'] ?? 'India',
                    'postal_code' => $record['postal_code'] ?? '400001',
                    'occupation' => $record['occupation'] ?? 'Salaried',
                    'company_name' => $record['company_name'] ?? 'Corporate Corp',
                    'transaction_limit' => floatval($record['transaction_limit'] ?? 500000.00),
                    'kyc_status' => $record['kyc_status'] ?? 'Verified', // Imported are verified by default or specified
                ]);

                // 2. Create bank Account balance
                Account::create([
                    'user_id' => $user->id,
                    'account_number' => $user->bank_account_number,
                    'account_type' => $user->account_type ?? 'Savings',
                    'balance' => floatval($record['initial_balance'] ?? 5000.00),
                    'currency' => 'INR',
                    'is_active' => true,
                ]);

                $importedCount++;
            }
        });

        return $importedCount;
    }

    /**
     * Generates a unique 12-digit account number.
     */
    private function generateAccountNumber(): string
    {
        do {
            $acc = '3099' . mt_rand(10000000, 99999999);
        } while (Account::where('account_number', $acc)->exists());

        return $acc;
    }
}
