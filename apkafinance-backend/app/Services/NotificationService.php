<?php

namespace App\Services;

use App\Models\User;
use App\Models\Loan;
use App\Models\EMISchedule;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    /**
     * Dispatch an EMI reminder alert.
     */
    public function sendEMIReminder(User $user, Loan $loan, EMISchedule $installment): void
    {
        $message = "Dear {$user->name}, this is a reminder that your monthly EMI of ₹" . number_format($installment->emi_amount, 2) . " for your {$loan->loan_type} loan is due on {$installment->due_date->format('d-M-Y')}. Please ensure sufficient balance in your bank account.";
        
        // Log the dispatch
        Log::info("NOTIFICATION SEND: User ID [{$user->id}] - EMI Due Reminder: {$message}");
    }

    /**
     * Dispatch a payment success confirmation.
     */
    public function sendPaymentConfirmation(User $user, float $amount, string $referenceNumber): void
    {
        $message = "Dear {$user->name}, your payment of ₹" . number_format($amount, 2) . " was successfully processed. Transaction Ref: {$referenceNumber}. Thank you for banking with ApkaFinance.";
        
        Log::info("NOTIFICATION SEND: User ID [{$user->id}] - Payment Success: {$message}");
    }

    /**
     * Dispatch a KYC Status Update notification.
     */
    public function sendKYCStatusAlert(User $user, string $status, ?string $rejectionReason = null): void
    {
        $message = "Dear {$user->name}, your KYC verification request has been [{$status}].";
        if ($status === 'Rejected' && $rejectionReason) {
            $message .= " Reason: {$rejectionReason}. Please re-upload valid documents.";
        }
        
        Log::info("NOTIFICATION SEND: User ID [{$user->id}] - KYC Status Alert: {$message}");
    }
}
