<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Loan;
use App\Models\Transaction;
use App\Models\EMISchedule;
use App\Models\CreditScore;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    use ApiResponse;

    /**
     * Retrieve customized stats for the user dashboard.
     */
    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();

        // 1. Account balances
        $account = Account::where('user_id', $user->id)->where('is_active', true)->first();
        $balance = $account ? floatval($account->balance) : 0.00;
        $accountNumber = $account ? $account->account_number : 'N/A';

        // 2. Loan balances
        $loans = Loan::where('user_id', $user->id)->whereIn('status', ['Active', 'Defaulted'])->get();
        $outstandingDebt = floatval($loans->sum('outstanding_balance'));
        $activeLoansCount = $loans->count();

        // 3. Upcoming EMI (find the earliest upcoming pending schedule)
        $upcomingEMI = EMISchedule::whereHas('loan', function($q) use ($user) {
                $q->where('user_id', $user->id);
            })
            ->whereIn('status', ['Pending', 'Overdue'])
            ->orderBy('due_date', 'asc')
            ->first();

        $nextEmiAmount = $upcomingEMI ? floatval($upcomingEMI->emi_amount + $upcomingEMI->penalty) : 0.00;
        $nextEmiDueDate = $upcomingEMI ? $upcomingEMI->due_date->format('Y-m-d') : null;
        $nextEmiStatus = $upcomingEMI ? $upcomingEMI->status : null;

        // 4. Credit Score details
        $creditHistory = CreditScore::where('user_id', $user->id)->orderBy('evaluated_at', 'asc')->get();
        $latestCredit = $creditHistory->last();
        
        $creditScore = $latestCredit ? intval($latestCredit->score) : intval($user->credit_score);
        $creditGrade = $latestCredit ? $latestCredit->grade : 'Fair';
        $creditFactors = $latestCredit ? $latestCredit->factors : [
            'income_score' => 20,
            'employment_score' => 20,
            'loan_leverage_score' => 50,
            'kyc_score' => $user->kyc_status === 'Verified' ? 50 : 0,
        ];

        // 5. Chart: Category-wise debit expenses
        $expenseBreakdown = Transaction::select('category', DB::raw('sum(amount) as value'))
            ->where('user_id', $user->id)
            ->where('type', 'Debit')
            ->where('status', 'Success')
            ->groupBy('category')
            ->get()
            ->map(fn($item) => [
                'name' => $item->category,
                'value' => floatval($item->value),
            ]);

        // Add loan EMIs under expenses
        $emiRepaymentsSum = Transaction::where('user_id', $user->id)
            ->where('type', 'EMI')
            ->where('status', 'Success')
            ->sum('amount');
            
        if ($emiRepaymentsSum > 0) {
            $expenseBreakdown[] = [
                'name' => 'Loan EMI Repayments',
                'value' => floatval($emiRepaymentsSum),
            ];
        }

        // 6. Chart: 6-month Income vs Expense Cashflow
        $cashflowTrend = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $monthStart = $date->copy()->startOfMonth();
            $monthEnd = $date->copy()->endOfMonth();

            $income = Transaction::where('user_id', $user->id)
                ->where('type', 'Credit')
                ->where('status', 'Success')
                ->whereBetween('created_at', [$monthStart, $monthEnd])
                ->sum('amount');

            $debited = Transaction::where('user_id', $user->id)
                ->where('type', 'Debit')
                ->where('status', 'Success')
                ->whereBetween('created_at', [$monthStart, $monthEnd])
                ->sum('amount');

            $emiDebited = Transaction::where('user_id', $user->id)
                ->where('type', 'EMI')
                ->where('status', 'Success')
                ->whereBetween('created_at', [$monthStart, $monthEnd])
                ->sum('amount');

            $cashflowTrend[] = [
                'month' => $date->format('M'),
                'Income' => floatval($income),
                'Expenses' => floatval($debited + $emiDebited),
            ];
        }

        // 7. Chart: Credit Score Timeline history
        $creditTimeline = $creditHistory->map(fn($c) => [
            'date' => Carbon::parse($c->evaluated_at)->format('d M Y'),
            'Score' => $c->score,
        ]);

        return $this->successResponse([
            'kpis' => [
                'bank_balance' => $balance,
                'bank_account_number' => $accountNumber,
                'outstanding_debt' => $outstandingDebt,
                'active_loans_count' => $activeLoansCount,
                'next_emi_amount' => $nextEmiAmount,
                'next_emi_due_date' => $nextEmiDueDate,
                'next_emi_status' => $nextEmiStatus,
            ],
            'credit_rating' => [
                'score' => $creditScore,
                'grade' => $creditGrade,
                'factors' => $creditFactors,
            ],
            'charts' => [
                'cashflow_trend' => $cashflowTrend,
                'expense_breakdown' => $expenseBreakdown,
                'credit_timeline' => $creditTimeline,
            ]
        ], 'User dashboard analytics retrieved.');
    }
}
