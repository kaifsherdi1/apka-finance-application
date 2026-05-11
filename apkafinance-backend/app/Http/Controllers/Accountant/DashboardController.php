<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Models\EMISchedule;
use App\Models\Transaction;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Carbon\Carbon;

class DashboardController extends Controller
{
    use ApiResponse;

    /**
     * Retrieve financial statistics for accountant dashboard.
     */
    public function stats(Request $request): JsonResponse
    {
        $today = Carbon::today();
        $endOfWeek = Carbon::today()->addDays(7);

        // 1. EMI stat counts
        $emiDueToday = EMISchedule::where('status', 'Pending')->whereDate('due_date', $today)->count();
        $emiDueThisWeek = EMISchedule::where('status', 'Pending')->whereBetween('due_date', [$today, $endOfWeek])->count();
        $overdueEMIs = EMISchedule::where('status', 'Overdue')->count();

        // 2. General Ledger summary (total credits, debits, cashflow)
        $totalCredits = floatval(Transaction::where('type', 'Credit')->where('status', 'Success')->sum('amount'));
        $totalDebits = floatval(Transaction::where('type', 'Debit')->where('status', 'Success')->sum('amount'));
        $emiCollected = floatval(Transaction::where('type', 'EMI')->where('status', 'Success')->sum('amount'));
        
        $creditsSum = $totalCredits + $emiCollected;
        $netCashFlow = round($creditsSum - $totalDebits, 2);

        // 3. Department Budget Breakdown (Treemap chart format)
        $budgetBreakdown = [
            ['name' => 'IT & Infrastructure', 'value' => 850000.00],
            ['name' => 'Loan Operations', 'value' => 1200000.00],
            ['name' => 'Customer Success', 'value' => 450000.00],
            ['name' => 'Compliance & KYC', 'value' => 300000.00],
            ['name' => 'Sales & Marketing', 'value' => 600000.00],
            ['name' => 'Human Resources', 'value' => 250000.00],
        ];

        return $this->successResponse([
            'kpis' => [
                'emi_due_today' => $emiDueToday,
                'emi_due_this_week' => $emiDueThisWeek,
                'overdue_emis_count' => $overdueEMIs,
            ],
            'general_ledger' => [
                'total_credits' => $creditsSum,
                'total_debits' => $totalDebits,
                'net_cash_flow' => $netCashFlow,
            ],
            'budget_breakdown' => $budgetBreakdown,
        ], 'Accountant dashboard statistics retrieved successfully.');
    }
}
