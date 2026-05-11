<?php

namespace App\Services;

use App\Models\Account;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Exception;

class TransactionService
{
    /**
     * Executes a credit (deposit) transaction on an account.
     */
    public function credit(Account $account, float $amount, string $category, string $description, ?int $loanId = null): Transaction
    {
        if ($amount <= 0) {
            throw new Exception("Amount must be greater than zero.");
        }

        return DB::transaction(function () use ($account, $amount, $category, $description, $loanId) {
            $account = Account::where('id', $account->id)->lockForUpdate()->first();
            
            $balanceBefore = $account->balance;
            $balanceAfter = $balanceBefore + $amount;
            
            // Update account balance
            $account->update(['balance' => $balanceAfter]);

            // Create ledger entry
            return Transaction::create([
                'user_id' => $account->user_id,
                'account_id' => $account->id,
                'loan_id' => $loanId,
                'type' => 'Credit',
                'amount' => $amount,
                'balance_before' => $balanceBefore,
                'balance_after' => $balanceAfter,
                'reference_number' => $this->generateReferenceNumber(),
                'description' => $description,
                'category' => $category,
                'status' => 'Success',
            ]);
        });
    }

    /**
     * Executes a debit (withdrawal/payment) transaction on an account.
     */
    public function debit(Account $account, float $amount, string $category, string $description, ?int $loanId = null): Transaction
    {
        if ($amount <= 0) {
            throw new Exception("Amount must be greater than zero.");
        }

        return DB::transaction(function () use ($account, $amount, $category, $description, $loanId) {
            $account = Account::where('id', $account->id)->lockForUpdate()->first();
            $user = User::find($account->user_id);

            // 1. Check transaction limit
            if ($user && $amount > $user->transaction_limit) {
                throw new Exception("Transaction exceeds user transaction limit of ₹" . number_format($user->transaction_limit, 2));
            }

            // 2. Check sufficient funds
            if ($account->balance < $amount) {
                throw new Exception("Insufficient account balance. Available: ₹" . number_format($account->balance, 2));
            }

            $balanceBefore = $account->balance;
            $balanceAfter = $balanceBefore - $amount;

            // Update account balance
            $account->update(['balance' => $balanceAfter]);

            // Create ledger entry
            return Transaction::create([
                'user_id' => $account->user_id,
                'account_id' => $account->id,
                'loan_id' => $loanId,
                'type' => 'Debit',
                'amount' => $amount,
                'balance_before' => $balanceBefore,
                'balance_after' => $balanceAfter,
                'reference_number' => $this->generateReferenceNumber(),
                'description' => $description,
                'category' => $category,
                'status' => 'Success',
            ]);
        });
    }

    /**
     * Executes a transfer between two accounts.
     */
    public function transfer(Account $fromAccount, Account $toAccount, float $amount, string $description): array
    {
        return DB::transaction(function () use ($fromAccount, $toAccount, $amount, $description) {
            $debitTx = $this->debit($fromAccount, $amount, 'Transfer', "Transfer to ACC-{$toAccount->account_number}: $description");
            $creditTx = $this->credit($toAccount, $amount, 'Transfer', "Transfer from ACC-{$fromAccount->account_number}: $description");

            return [
                'sender_transaction' => $debitTx,
                'receiver_transaction' => $creditTx,
            ];
        });
    }

    /**
     * Generates a secure unique financial reference number.
     */
    private function generateReferenceNumber(): string
    {
        do {
            $ref = 'REF-' . strtoupper(Str::random(12));
        } while (Transaction::where('reference_number', $ref)->exists());

        return $ref;
    }
}
