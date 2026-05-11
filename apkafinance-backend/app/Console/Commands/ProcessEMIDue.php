<?php

namespace App\Console\Commands;

use App\Models\EMISchedule;
use App\Models\Account;
use App\Models\Loan;
use App\Services\TransactionService;
use App\Services\NotificationService;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Exception;

class ProcessEMIDue extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'emi:process-due';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Process due EMIs daily. Auto-debits accounts or marks as overdue and charges penalties.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info("Starting daily EMI due processing...");

        $transactionService = new TransactionService();
        $notificationService = new NotificationService();

        // 1. Get all pending EMIs due on or before today
        $dueInstallments = EMISchedule::where('status', 'Pending')
            ->where('due_date', '<=', Carbon::today())
            ->get();

        $this->info("Found {$dueInstallments->count()} due EMI installments.");

        foreach ($dueInstallments as $inst) {
            $loan = $inst->loan;
            $user = $loan->user;
            
            // Fetch user's active bank account
            $account = Account::where('user_id', $user->id)->where('is_active', true)->first();

            if (!$account) {
                // No account to debit, immediately mark as overdue
                $this->markAsOverdue($inst, $loan, $user, $notificationService, "No active linked account.");
                continue;
            }

            // Attempt to auto-debit
            if ($account->balance >= $inst->emi_amount) {
                try {
                    DB::transaction(function () use ($inst, $loan, $account, $user, $transactionService, $notificationService) {
                        // 1. Debit the account
                        $tx = $transactionService->debit(
                            $account,
                            $inst->emi_amount,
                            'EMI',
                            "Auto-Debit EMI Repayment - Inst #{$inst->installment_number} for Loan #LN-" . str_pad($loan->id, 4, '0', STR_PAD_LEFT),
                            $loan->id
                        );

                        // 2. Update installment status
                        $inst->update([
                            'status' => 'Paid',
                            'paid_at' => now(),
                            'transaction_id' => $tx->id,
                        ]);

                        // 3. Update loan balances
                        $newAmountPaid = round($loan->amount_paid + $inst->emi_amount, 2);
                        $newOutstanding = max(0.00, round($loan->total_payable - $newAmountPaid, 2));
                        
                        $loanUpdates = [
                            'amount_paid' => $newAmountPaid,
                            'outstanding_balance' => $newOutstanding,
                        ];

                        if ($newOutstanding == 0) {
                            $loanUpdates['status'] = 'Closed';
                            $loanUpdates['closed_at'] = now();
                        }

                        $loan->update($loanUpdates);

                        // 4. Dispatch notification
                        $notificationService->sendPaymentConfirmation($user, $inst->emi_amount, $tx->reference_number);
                    });

                    $this->info("Successfully processed auto-debit for User: {$user->name}, Loan ID: {$loan->id}, Inst #: {$inst->installment_number}");

                } catch (Exception $e) {
                    $this->error("Failed to auto-debit for User: {$user->name}. Error: " . $e->getMessage());
                    $this->markAsOverdue($inst, $loan, $user, $notificationService, "Auto-debit transaction failed.");
                }
            } else {
                // Insufficient funds, mark as overdue
                $this->markAsOverdue($inst, $loan, $user, $notificationService, "Insufficient account balance.");
            }
        }

        $this->info("Daily EMI processing complete.");
    }

    /**
     * Mark an installment as overdue and charge a penalty.
     */
    private function markAsOverdue(EMISchedule $inst, Loan $loan, $user, NotificationService $notificationService, string $reason): void
    {
        $penaltyFee = 150.00; // Flat late payment penalty

        DB::transaction(function () use ($inst, $loan, $penaltyFee) {
            $inst->update([
                'status' => 'Overdue',
                'penalty' => $penaltyFee,
            ]);

            // Increase outstanding balance on loan due to penalty
            $loan->update([
                'total_payable' => round($loan->total_payable + $penaltyFee, 2),
                'outstanding_balance' => round($loan->outstanding_balance + $penaltyFee, 2),
            ]);
        });

        $this->warn("Installment #{$inst->installment_number} for User: {$user->name} marked as OVERDUE. Reason: {$reason}");
        
        // Dispatch email/SMS reminder alerts
        $notificationService->sendEMIReminder($user, $loan, $inst);
    }
}
