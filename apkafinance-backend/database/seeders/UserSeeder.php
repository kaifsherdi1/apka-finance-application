<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Account;
use App\Models\CreditScore;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Seed Admin
        $admin = User::create([
            'name' => 'System Administrator',
            'email' => 'admin@apkafinance.com',
            'phone' => '9876543210',
            'password' => Hash::make('Admin@123'),
            'role' => 'admin',
            'gender' => 'Male',
            'date_of_birth' => '1985-06-15',
            'aadhaar_number' => '123456789012',
            'pan_number' => 'ABCDE1234F',
            'bank_name' => 'ApkaFinance Corporate',
            'bank_account_number' => '309911112222',
            'ifsc_code' => 'APKA0000001',
            'account_type' => 'Current',
            'salary' => 250000.00,
            'credit_score' => 850,
            'address_line_1' => 'ApkaFinance Corporate Tower',
            'address_line_2' => 'Bandra Kurla Complex',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'country' => 'India',
            'postal_code' => '400051',
            'occupation' => 'Management',
            'company_name' => 'ApkaFinance Ltd',
            'transaction_limit' => 5000000.00,
            'kyc_status' => 'Verified'
        ]);

        Account::create([
            'user_id' => $admin->id,
            'account_number' => $admin->bank_account_number,
            'account_type' => $admin->account_type,
            'balance' => 12500000.00,
            'currency' => 'INR',
            'is_active' => true,
        ]);

        // 2. Seed Manager
        $manager = User::create([
            'name' => 'Portfolio Manager',
            'email' => 'manager@apkafinance.com',
            'phone' => '9876543211',
            'password' => Hash::make('Manager@123'),
            'role' => 'manager',
            'gender' => 'Female',
            'date_of_birth' => '1988-10-22',
            'aadhaar_number' => '123456789013',
            'pan_number' => 'ABCDE1234G',
            'bank_name' => 'ApkaFinance Bank',
            'bank_account_number' => '309922223333',
            'ifsc_code' => 'APKA0001234',
            'account_type' => 'Savings',
            'salary' => 120000.00,
            'credit_score' => 800,
            'address_line_1' => 'S-5 Sector 15',
            'address_line_2' => 'Noida Express Highway',
            'city' => 'Noida',
            'state' => 'Uttar Pradesh',
            'country' => 'India',
            'postal_code' => '201301',
            'occupation' => 'Management',
            'company_name' => 'ApkaFinance Ltd',
            'transaction_limit' => 1000000.00,
            'kyc_status' => 'Verified'
        ]);

        Account::create([
            'user_id' => $manager->id,
            'account_number' => $manager->bank_account_number,
            'account_type' => $manager->account_type,
            'balance' => 450000.00,
            'currency' => 'INR',
            'is_active' => true,
        ]);

        // 3. Seed Accountant
        $accountant = User::create([
            'name' => 'Chief Accountant',
            'email' => 'accountant@apkafinance.com',
            'phone' => '9876543212',
            'password' => Hash::make('Account@123'),
            'role' => 'accountant',
            'gender' => 'Male',
            'date_of_birth' => '1990-03-05',
            'aadhaar_number' => '123456789014',
            'pan_number' => 'ABCDE1234H',
            'bank_name' => 'ApkaFinance Bank',
            'bank_account_number' => '309933334444',
            'ifsc_code' => 'APKA0001234',
            'account_type' => 'Savings',
            'salary' => 85000.00,
            'credit_score' => 760,
            'address_line_1' => 'H-102 Salt Lake',
            'address_line_2' => 'Sector 5',
            'city' => 'Kolkata',
            'state' => 'West Bengal',
            'country' => 'India',
            'postal_code' => '700091',
            'occupation' => 'Accounting',
            'company_name' => 'ApkaFinance Ltd',
            'transaction_limit' => 800000.00,
            'kyc_status' => 'Verified'
        ]);

        Account::create([
            'user_id' => $accountant->id,
            'account_number' => $accountant->bank_account_number,
            'account_type' => $accountant->account_type,
            'balance' => 280000.00,
            'currency' => 'INR',
            'is_active' => true,
        ]);

        // 4. Seed Standard Users
        $standardUsers = [
            [
                'name' => 'Aarav Sharma',
                'email' => 'aarav.sharma@example.com',
                'phone' => '9812345670',
                'password' => Hash::make('User@123'),
                'role' => 'user',
                'gender' => 'Male',
                'date_of_birth' => '1994-04-12',
                'aadhaar_number' => '234567890123',
                'pan_number' => 'BCDEF2345G',
                'bank_name' => 'State Bank of India',
                'bank_account_number' => '309944445555',
                'ifsc_code' => 'SBIN0001234',
                'account_type' => 'Savings',
                'salary' => 85000.00,
                'credit_score' => 742,
                'address_line_1' => 'A-402 Shanti Sadan',
                'address_line_2' => 'Andheri West',
                'city' => 'Mumbai',
                'state' => 'Maharashtra',
                'country' => 'India',
                'postal_code' => '400053',
                'occupation' => 'Salaried',
                'company_name' => 'Tech Solutions Ltd',
                'transaction_limit' => 500000.00,
                'kyc_status' => 'Verified',
                'initial_balance' => 78900.00
            ],
            [
                'name' => 'Priya Patel',
                'email' => 'priya.patel@example.com',
                'phone' => '9812345671',
                'password' => Hash::make('User@123'),
                'role' => 'user',
                'gender' => 'Female',
                'date_of_birth' => '1991-08-28',
                'aadhaar_number' => '345678901234',
                'pan_number' => 'CDEFG3456H',
                'bank_name' => 'HDFC Bank',
                'bank_account_number' => '309955556666',
                'ifsc_code' => 'HDFC0000456',
                'account_type' => 'Current',
                'salary' => 140000.00,
                'credit_score' => 810,
                'address_line_1' => '44 Green Glen Villa',
                'address_line_2' => 'Satellite Road',
                'city' => 'Ahmedabad',
                'state' => 'Gujarat',
                'country' => 'India',
                'postal_code' => '380015',
                'occupation' => 'Self-Employed',
                'company_name' => 'Priya Patel Clinic',
                'transaction_limit' => 1500000.00,
                'kyc_status' => 'Verified',
                'initial_balance' => 245000.00
            ],
            [
                'name' => 'Amit Verma',
                'email' => 'amit.verma@example.com',
                'phone' => '9812345672',
                'password' => Hash::make('User@123'),
                'role' => 'user',
                'gender' => 'Male',
                'date_of_birth' => '1989-12-05',
                'aadhaar_number' => '456789012345',
                'pan_number' => 'DEFGH4567I',
                'bank_name' => 'Punjab National Bank',
                'bank_account_number' => '309966667777',
                'ifsc_code' => 'PUNB0000987',
                'account_type' => 'Savings',
                'salary' => 45000.00,
                'credit_score' => 620,
                'address_line_1' => 'Sector 7, Qtr 102',
                'address_line_2' => 'R K Puram',
                'city' => 'Delhi',
                'state' => 'Delhi',
                'country' => 'India',
                'postal_code' => '110022',
                'occupation' => 'Government Job',
                'company_name' => 'Ministry of Finance',
                'transaction_limit' => 200000.00,
                'kyc_status' => 'Verified',
                'initial_balance' => 15200.00
            ],
            [
                'name' => 'Sneha Reddy',
                'email' => 'sneha.reddy@example.com',
                'phone' => '9812345673',
                'password' => Hash::make('User@123'),
                'role' => 'user',
                'gender' => 'Female',
                'date_of_birth' => '1995-11-19',
                'aadhaar_number' => '567890123456',
                'pan_number' => 'EFGHI5678J',
                'bank_name' => 'ICICI Bank',
                'bank_account_number' => '309977778888',
                'ifsc_code' => 'ICIC0000102',
                'account_type' => 'Savings',
                'salary' => 95000.00,
                'credit_score' => 790,
                'address_line_1' => 'Flat 503, Legend Heights',
                'address_line_2' => 'Gachibowli',
                'city' => 'Hyderabad',
                'state' => 'Telangana',
                'country' => 'India',
                'postal_code' => '500032',
                'occupation' => 'Salaried',
                'company_name' => 'Deloitte Consulting',
                'transaction_limit' => 600000.00,
                'kyc_status' => 'Verified',
                'initial_balance' => 112000.00
            ],
            [
                'name' => 'Rohan Das',
                'email' => 'rohan.das@example.com',
                'phone' => '9812345674',
                'password' => Hash::make('User@123'),
                'role' => 'user',
                'gender' => 'Male',
                'date_of_birth' => '1998-07-07',
                'aadhaar_number' => '678901234567',
                'pan_number' => 'FGHIJ6789K',
                'bank_name' => 'Axis Bank',
                'bank_account_number' => '309988889999',
                'ifsc_code' => 'UTIB0000234',
                'account_type' => 'Savings',
                'salary' => 28000.00,
                'credit_score' => 550, // Low score
                'address_line_1' => '15/A Gariahat Road',
                'address_line_2' => 'Near Ballygunge',
                'city' => 'Kolkata',
                'state' => 'West Bengal',
                'country' => 'India',
                'postal_code' => '700019',
                'occupation' => 'Salaried',
                'company_name' => 'InnoTech Softwares',
                'transaction_limit' => 100000.00,
                'kyc_status' => 'Pending', // Pending KYC
                'initial_balance' => 4500.00
            ]
        ];

        foreach ($standardUsers as $ud) {
            $initialBalance = $ud['initial_balance'];
            unset($ud['initial_balance']);

            $user = User::create($ud);

            // Create bank Account
            Account::create([
                'user_id' => $user->id,
                'account_number' => $user->bank_account_number,
                'account_type' => $user->account_type,
                'balance' => $initialBalance,
                'currency' => 'INR',
                'is_active' => true,
            ]);

            // Save baseline credit score history
            CreditScore::create([
                'user_id' => $user->id,
                'score' => $user->credit_score,
                'grade' => $this->getGradeFromScore($user->credit_score),
                'factors' => [
                    'income_score' => $user->salary > 80000 ? 50 : 20,
                    'employment_score' => 30,
                    'loan_leverage_score' => 50,
                    'kyc_score' => $user->kyc_status === 'Verified' ? 50 : 0,
                ],
                'evaluated_at' => now()->subDays(30),
            ]);
        }
    }

    private function getGradeFromScore(int $score): string
    {
        if ($score >= 800) return 'Excellent';
        if ($score >= 740) return 'Very Good';
        if ($score >= 670) return 'Good';
        if ($score >= 580) return 'Fair';
        return 'Poor';
    }
}
