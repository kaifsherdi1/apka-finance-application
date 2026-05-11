<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Loan;
use App\Models\EMISchedule;
use App\Models\Account;
use App\Models\Transaction;
use App\Services\LoanService;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LoanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $loanService = new LoanService();

        // Fetch standard users
        $aarav = User::where('email', 'aarav.sharma@example.com')->first();
        $priya = User::where('email', 'priya.patel@example.com')->first();
        $amit = User::where('email', 'amit.verma@example.com')->first();
        $sneha = User::where('email', 'sneha.reddy@example.com')->first();

        $manager = User::where('role', 'manager')->first();

        // 1. Seed Aarav Sharma's Active Personal Loan (5 Lakhs, 10.5%, 72 Months, 36 Paid)
        if ($aarav) {
            $principal = 500000.00;
            $rate = 10.50;
            $tenure = 72;
            $emi = $loanService->calculateEMI($principal, $rate, $tenure);
            $totalPayable = round($emi * $tenure, 2);
            $totalInterest = round($totalPayable - $principal, 2);
            
            $loan = Loan::create([
                'user_id' => $aarav->id,
                'loan_type' => 'Personal',
                'principal' => $principal,
                'interest_rate' => $rate,
                'tenure_months' => $tenure,
                'monthly_emi' => $emi,
                'total_interest' => $totalInterest,
                'total_payable' => $totalPayable,
                'amount_paid' => 0.00, // Will be updated by paid schedules
                'outstanding_balance' => $totalPayable,
                'status' => 'Active',
                'disbursed_at' => Carbon::now()->subMonths(36), // 3 years ago
                'approved_by' => $manager ? $manager->id : null,
            ]);

            // Generate full amortization schedule
            $amortization = $loanService->generateAmortizationSchedule($loan);
            $amountPaid = 0.00;

            foreach ($amortization as $inst) {
                $status = 'Pending';
                $paidAt = null;
                $txId = null;

                // Mark first 36 installments as Paid
                if ($inst['installment_number'] <= 36) {
                    $status = 'Paid';
                    $paidAt = Carbon::parse($inst['due_date'])->addHours(10); // Paid at 10 AM on due date
                    $amountPaid += $inst['emi_amount'];

                    // Generate a seed transaction for each paid EMI
                    $account = Account::where('user_id', $aarav->id)->first();
                    if ($account) {
                        $tx = Transaction::create([
                            'user_id' => $aarav->id,
                            'account_id' => $account->id,
                            'loan_id' => $loan->id,
                            'type' => 'EMI',
                            'amount' => $inst['emi_amount'],
                            'balance_before' => $account->balance + $inst['emi_amount'], // mock prior balance
                            'balance_after' => $account->balance,
                            'reference_number' => 'REF-EMI' . str_pad($inst['installment_number'], 4, '0', STR_PAD_LEFT) . strtoupper(Str::random(6)),
                            'description' => "EMI Repayment - Inst #{$inst['installment_number']} for Loan #LN-" . str_pad($loan->id, 4, '0', STR_PAD_LEFT),
                            'category' => 'Loan Repayment',
                            'status' => 'Success',
                            'created_at' => $paidAt,
                        ]);
                        $txId = $tx->id;
                    }
                }

                EMISchedule::create([
                    'loan_id' => $loan->id,
                    'installment_number' => $inst['installment_number'],
                    'due_date' => $inst['due_date'],
                    'principal_component' => $inst['principal_component'],
                    'interest_component' => $inst['interest_component'],
                    'emi_amount' => $inst['emi_amount'],
                    'status' => $status,
                    'paid_at' => $paidAt,
                    'transaction_id' => $txId,
                    'created_at' => $loan->disbursed_at,
                ]);
            }

            // Update loan record with amounts paid
            $loan->update([
                'amount_paid' => $amountPaid,
                'outstanding_balance' => round($totalPayable - $amountPaid, 2)
            ]);
        }

        // 2. Seed Priya Patel's Pending Business Loan (25 Lakhs, 8.75%, 120 Months)
        if ($priya) {
            $principal = 2500000.00;
            $rate = 8.75;
            $tenure = 120;
            $emi = $loanService->calculateEMI($principal, $rate, $tenure);
            $totalPayable = round($emi * $tenure, 2);
            $totalInterest = round($totalPayable - $principal, 2);

            Loan::create([
                'user_id' => $priya->id,
                'loan_type' => 'Business',
                'principal' => $principal,
                'interest_rate' => $rate,
                'tenure_months' => $tenure,
                'monthly_emi' => $emi,
                'total_interest' => $totalInterest,
                'total_payable' => $totalPayable,
                'amount_paid' => 0.00,
                'outstanding_balance' => $totalPayable,
                'status' => 'Pending',
                'disbursed_at' => null,
                'approved_by' => null,
            ]);
        }

        // 3. Seed Amit Verma's Active Home Loan (15 Lakhs, 9.2%, 180 Months, 12 Paid, 1 Overdue)
        if ($amit) {
            $principal = 1500000.00;
            $rate = 9.20;
            $tenure = 180;
            $emi = $loanService->calculateEMI($principal, $rate, $tenure);
            $totalPayable = round($emi * $tenure, 2);
            $totalInterest = round($totalPayable - $principal, 2);

            $loan = Loan::create([
                'user_id' => $amit->id,
                'loan_type' => 'Home',
                'principal' => $principal,
                'interest_rate' => $rate,
                'tenure_months' => $tenure,
                'monthly_emi' => $emi,
                'total_interest' => $totalInterest,
                'total_payable' => $totalPayable,
                'amount_paid' => 0.00,
                'outstanding_balance' => $totalPayable,
                'status' => 'Active',
                'disbursed_at' => Carbon::now()->subMonths(13), // Disbursed 13 months ago
                'approved_by' => $manager ? $manager->id : null,
            ]);

            $amortization = $loanService->generateAmortizationSchedule($loan);
            $amountPaid = 0.00;

            foreach ($amortization as $inst) {
                $status = 'Pending';
                $paidAt = null;
                $txId = null;

                if ($inst['installment_number'] <= 12) {
                    $status = 'Paid';
                    $paidAt = Carbon::parse($inst['due_date'])->addHours(11);
                    $amountPaid += $inst['emi_amount'];

                    $account = Account::where('user_id', $amit->id)->first();
                    if ($account) {
                        $tx = Transaction::create([
                            'user_id' => $amit->id,
                            'account_id' => $account->id,
                            'loan_id' => $loan->id,
                            'type' => 'EMI',
                            'amount' => $inst['emi_amount'],
                            'balance_before' => $account->balance + $inst['emi_amount'],
                            'balance_after' => $account->balance,
                            'reference_number' => 'REF-EMI-AMIT' . str_pad($inst['installment_number'], 3, '0', STR_PAD_LEFT) . strtoupper(Str::random(6)),
                            'description' => "EMI Payment #{$inst['installment_number']} for Home Loan",
                            'category' => 'Loan Repayment',
                            'status' => 'Success',
                            'created_at' => $paidAt,
                        ]);
                        $txId = $tx->id;
                    }
                } elseif ($inst['installment_number'] === 13) {
                    // Mark installment 13 as Overdue (due a few days ago)
                    $status = 'Overdue';
                }

                EMISchedule::create([
                    'loan_id' => $loan->id,
                    'installment_number' => $inst['installment_number'],
                    'due_date' => $inst['due_date'],
                    'principal_component' => $inst['principal_component'],
                    'interest_component' => $inst['interest_component'],
                    'emi_amount' => $inst['emi_amount'],
                    'penalty' => $status === 'Overdue' ? 150.00 : 0.00, // Add penalty for overdue
                    'status' => $status,
                    'paid_at' => $paidAt,
                    'transaction_id' => $txId,
                    'created_at' => $loan->disbursed_at,
                ]);
            }

            $loan->update([
                'amount_paid' => $amountPaid,
                'outstanding_balance' => round($totalPayable - $amountPaid, 2)
            ]);
        }

        // 4. Seed Sneha Reddy's Closed Car Loan (3 Lakhs, 11.5%, 24 Months, All Paid)
        if ($sneha) {
            $principal = 300000.00;
            $rate = 11.50;
            $tenure = 24;
            $emi = $loanService->calculateEMI($principal, $rate, $tenure);
            $totalPayable = round($emi * $tenure, 2);
            $totalInterest = round($totalPayable - $principal, 2);

            $loan = Loan::create([
                'user_id' => $sneha->id,
                'loan_type' => 'Car',
                'principal' => $principal,
                'interest_rate' => $rate,
                'tenure_months' => $tenure,
                'monthly_emi' => $emi,
                'total_interest' => $totalInterest,
                'total_payable' => $totalPayable,
                'amount_paid' => $totalPayable,
                'outstanding_balance' => 0.00,
                'status' => 'Closed',
                'disbursed_at' => Carbon::now()->subMonths(26), // 26 months ago
                'closed_at' => Carbon::now()->subMonths(2),
                'approved_by' => $manager ? $manager->id : null,
            ]);

            $amortization = $loanService->generateAmortizationSchedule($loan);

            foreach ($amortization as $inst) {
                $paidAt = Carbon::parse($inst['due_date'])->addHours(14);
                
                $account = Account::where('user_id', $sneha->id)->first();
                $txId = null;
                if ($account) {
                    $tx = Transaction::create([
                        'user_id' => $sneha->id,
                        'account_id' => $account->id,
                        'loan_id' => $loan->id,
                        'type' => 'EMI',
                        'amount' => $inst['emi_amount'],
                        'balance_before' => $account->balance + $inst['emi_amount'],
                        'balance_after' => $account->balance,
                        'reference_number' => 'REF-EMI-SNEHA' . str_pad($inst['installment_number'], 3, '0', STR_PAD_LEFT) . strtoupper(Str::random(6)),
                        'description' => "EMI Repayment #{$inst['installment_number']} for Car Loan",
                        'category' => 'Loan Repayment',
                        'status' => 'Success',
                        'created_at' => $paidAt,
                    ]);
                    $txId = $tx->id;
                }

                EMISchedule::create([
                    'loan_id' => $loan->id,
                    'installment_number' => $inst['installment_number'],
                    'due_date' => $inst['due_date'],
                    'principal_component' => $inst['principal_component'],
                    'interest_component' => $inst['interest_component'],
                    'emi_amount' => $inst['emi_amount'],
                    'status' => 'Paid',
                    'paid_at' => $paidAt,
                    'transaction_id' => $txId,
                    'created_at' => $loan->disbursed_at,
                ]);
            }
        }
    }
}
