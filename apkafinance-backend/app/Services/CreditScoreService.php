<?php

namespace App\Services;

use App\Models\User;
use App\Models\CreditScore;

class CreditScoreService
{
    /**
     * Evaluates a user's credit score based on income, employment, and active loans.
     */
    public function evaluateCreditScore(User $user): CreditScore
    {
        // Start with a baseline score
        $score = 600; 

        $factors = [
            'income_score' => 0,
            'employment_score' => 0,
            'loan_leverage_score' => 0,
            'kyc_score' => 0
        ];

        // 1. Income factor (Salary)
        if ($user->salary >= 100000) {
            $score += 100;
            $factors['income_score'] = 100;
        } elseif ($user->salary >= 50000) {
            $score += 50;
            $factors['income_score'] = 50;
        } elseif ($user->salary >= 25000) {
            $score += 20;
            $factors['income_score'] = 20;
        } else {
            $score -= 20;
            $factors['income_score'] = -20;
        }

        // 2. Employment/Occupation factor
        $stableOccupations = ['Salaried', 'Government Job', 'Professional', 'Doctor', 'Engineer'];
        if (in_array($user->occupation, $stableOccupations)) {
            $score += 50;
            $factors['employment_score'] = 50;
        } elseif ($user->occupation === 'Self-Employed') {
            $score += 20;
            $factors['employment_score'] = 20;
        } else {
            $score -= 30;
            $factors['employment_score'] = -30;
        }

        // 3. Loan Leverage (existing loans outstanding)
        $activeLoansCount = $user->loans()->whereIn('status', ['Active', 'Defaulted'])->count();
        if ($activeLoansCount === 0) {
            $score += 50;
            $factors['loan_leverage_score'] = 50;
        } elseif ($activeLoansCount === 1) {
            $score += 10;
            $factors['loan_leverage_score'] = 10;
        } elseif ($activeLoansCount >= 3) {
            $score -= 100; // Too many active loans is risky
            $factors['loan_leverage_score'] = -100;
        }

        // 4. KYC Status factor
        if ($user->kyc_status === 'Verified') {
            $score += 50;
            $factors['kyc_score'] = 50;
        } elseif ($user->kyc_status === 'Rejected') {
            $score -= 50;
            $factors['kyc_score'] = -50;
        }

        // Clip the score to credit rating bounds [300, 850]
        $score = max(300, min(850, $score));

        // Determine the grade label
        $grade = $this->getGradeFromScore($score);

        // Update the user's primary credit score
        $user->update(['credit_score' => $score]);

        // Save a log in credit_scores history table
        return CreditScore::create([
            'user_id' => $user->id,
            'score' => $score,
            'grade' => $grade,
            'factors' => $factors,
            'evaluated_at' => now(),
        ]);
    }

    /**
     * Maps numerical score value to descriptive Grade label.
     */
    public function getGradeFromScore(int $score): string
    {
        if ($score >= 800) {
            return 'Excellent';
        } elseif ($score >= 740) {
            return 'Very Good';
        } elseif ($score >= 670) {
            return 'Good';
        } elseif ($score >= 580) {
            return 'Fair';
        }
        return 'Poor';
    }
}
