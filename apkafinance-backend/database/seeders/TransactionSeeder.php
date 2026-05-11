<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Account;
use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TransactionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Fetch users
        $aarav = User::where('email', 'aarav.sharma@example.com')->first();
        $priya = User::where('email', 'priya.patel@example.com')->first();
        $amit = User::where('email', 'amit.verma@example.com')->first();
        $sneha = User::where('email', 'sneha.reddy@example.com')->first();

        // 1. Seed Aarav Sharma's extra transactions
        if ($aarav) {
            $account = Account::where('user_id', $aarav->id)->first();
            if ($account) {
                $transactions = [
                    [
                        'type' => 'Credit',
                        'amount' => 85000.00,
                        'category' => 'Salary',
                        'description' => 'Monthly Salary - Tech Solutions Ltd',
                        'days_ago' => 5,
                    ],
                    [
                        'type' => 'Debit',
                        'amount' => 1500.00,
                        'category' => 'Utilities',
                        'description' => 'Electricity Bill Payment',
                        'days_ago' => 4,
                    ],
                    [
                        'type' => 'Debit',
                        'amount' => 4200.00,
                        'category' => 'Shopping',
                        'description' => 'Amazon India Purchase',
                        'days_ago' => 3,
                    ],
                    [
                        'type' => 'Debit',
                        'amount' => 850.00,
                        'category' => 'Food',
                        'description' => 'Swiggy Dinner Order',
                        'days_ago' => 2,
                    ],
                    [
                        'type' => 'Credit',
                        'amount' => 2500.00,
                        'category' => 'Transfer',
                        'description' => 'Reimbursement from colleague',
                        'days_ago' => 1,
                    ]
                ];

                $this->insertTransactions($aarav, $account, $transactions);
            }
        }

        // 2. Seed Priya Patel's transactions
        if ($priya) {
            $account = Account::where('user_id', $priya->id)->first();
            if ($account) {
                $transactions = [
                    [
                        'type' => 'Credit',
                        'amount' => 140000.00,
                        'category' => 'Salary',
                        'description' => 'Clinic Weekly Receipts',
                        'days_ago' => 10,
                    ],
                    [
                        'type' => 'Debit',
                        'amount' => 18500.00,
                        'category' => 'Business',
                        'description' => 'Medical Equipment Supplies',
                        'days_ago' => 8,
                    ],
                    [
                        'type' => 'Debit',
                        'amount' => 3500.00,
                        'category' => 'Food',
                        'description' => 'Zomato Fine Dine Restaurant',
                        'days_ago' => 4,
                    ]
                ];

                $this->insertTransactions($priya, $account, $transactions);
            }
        }

        // 3. Seed Amit Verma's transactions
        if ($amit) {
            $account = Account::where('user_id', $amit->id)->first();
            if ($account) {
                $transactions = [
                    [
                        'type' => 'Credit',
                        'amount' => 45000.00,
                        'category' => 'Salary',
                        'description' => 'Govt Monthly Salary Credited',
                        'days_ago' => 12,
                    ],
                    [
                        'type' => 'Debit',
                        'amount' => 4500.00,
                        'category' => 'Utilities',
                        'description' => 'Grocery shopping - BigBasket',
                        'days_ago' => 10,
                    ],
                    [
                        'type' => 'Debit',
                        'amount' => 1200.00,
                        'category' => 'Transfer',
                        'description' => 'UPI to Mother',
                        'days_ago' => 5,
                    ]
                ];

                $this->insertTransactions($amit, $account, $transactions);
            }
        }

        // 4. Seed Sneha Reddy's transactions
        if ($sneha) {
            $account = Account::where('user_id', $sneha->id)->first();
            if ($account) {
                $transactions = [
                    [
                        'type' => 'Credit',
                        'amount' => 95000.00,
                        'category' => 'Salary',
                        'description' => 'Salary Deposit - Deloitte Corp',
                        'days_ago' => 6,
                    ],
                    [
                        'type' => 'Debit',
                        'amount' => 8500.00,
                        'category' => 'Shopping',
                        'description' => 'Zara Clothing purchase',
                        'days_ago' => 5,
                    ],
                    [
                        'type' => 'Debit',
                        'amount' => 450.00,
                        'category' => 'Food',
                        'description' => 'Starbucks Coffee',
                        'days_ago' => 2,
                    ]
                ];

                $this->insertTransactions($sneha, $account, $transactions);
            }
        }
    }

    /**
     * Helper to insert transaction records while modifying the account balance safely.
     */
    private function insertTransactions(User $user, Account $account, array $transactions): void
    {
        foreach ($transactions as $tx) {
            $amount = $tx['amount'];
            $balanceBefore = $account->balance;
            
            if ($tx['type'] === 'Credit') {
                $balanceAfter = $balanceBefore + $amount;
            } else {
                $balanceAfter = $balanceBefore - $amount;
            }

            // Update local account model balance for sequential consistency
            $account->update(['balance' => $balanceAfter]);

            Transaction::create([
                'user_id' => $user->id,
                'account_id' => $account->id,
                'loan_id' => null,
                'type' => $tx['type'],
                'amount' => $amount,
                'balance_before' => $balanceBefore,
                'balance_after' => $balanceAfter,
                'reference_number' => 'REF-' . strtoupper(Str::random(12)),
                'description' => $tx['description'],
                'category' => $tx['category'],
                'status' => 'Success',
                'created_at' => Carbon::now()->subDays($tx['days_ago'])->addHours(12),
            ]);
        }
    }
}
