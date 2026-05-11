<?php

namespace App\Services;

use App\Models\Loan;
use Carbon\Carbon;

class LoanService
{
    /**
     * Calculates the Monthly EMI based on Principal, Annual Interest Rate, and Tenure.
     */
    public function calculateEMI(float $principal, float $annualRate, int $tenureMonths): float
    {
        $r = $annualRate / (12 * 100);
        
        // If interest rate is 0, simple division
        if ($r == 0) {
            return round($principal / $tenureMonths, 2);
        }

        $emi = $principal * $r * pow(1 + $r, $tenureMonths) / (pow(1 + $r, $tenureMonths) - 1);
        return round($emi, 2);
    }

    /**
     * Generates a monthly amortization schedule for a loan.
     */
    public function generateAmortizationSchedule(Loan $loan): array
    {
        $schedule = [];
        $balance = $loan->principal;
        $r = $loan->interest_rate / (12 * 100);
        $emi = $loan->monthly_emi;
        $date = Carbon::parse($loan->disbursed_at ?? now())->addMonth();

        for ($i = 1; $i <= $loan->tenure_months; $i++) {
            $interest = round($balance * $r, 2);
            $principal = round($emi - $interest, 2);
            
            // Adjust final installment to match outstanding balance
            if ($i === $loan->tenure_months) {
                $principal = $balance;
                $emi = round($principal + $interest, 2);
                $balance = 0.00;
            } else {
                $balance = round($balance - $principal, 2);
            }

            $schedule[] = [
                'installment_number' => $i,
                'due_date' => $date->copy()->format('Y-m-d'),
                'emi_amount' => $emi,
                'principal_component' => $principal,
                'interest_component' => $interest,
                'outstanding_balance' => max(0.00, $balance),
            ];
            $date->addMonth();
        }
        
        return $schedule;
    }
}
