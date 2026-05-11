<?php

namespace App\Http\Controllers\Manager;

use App\Http\Controllers\Controller;
use App\Models\Loan;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Carbon\Carbon;

class DashboardController extends Controller
{
    use ApiResponse;

    /**
     * Retrieve department statistics for managers.
     */
    public function stats(Request $request): JsonResponse
    {
        $pendingApprovals = Loan::where('status', 'Pending')->count();
        $totalActivePortfolio = floatval(Loan::where('status', 'Active')->sum('principal'));

        // Target vs Actual calculations
        $targetDisbursement = 2500000.00; // 25 Lakhs monthly target
        $currentMonthDisbursed = floatval(Loan::whereIn('status', ['Active', 'Closed'])
            ->whereMonth('disbursed_at', Carbon::now()->month)
            ->whereYear('disbursed_at', Carbon::now()->year)
            ->sum('principal'));

        $targetPercentage = $targetDisbursement > 0 ? round(($currentMonthDisbursed / $targetDisbursement) * 100, 2) : 0;

        // Portfolio breakdown by department/loan category
        $teamPortfolio = Loan::select('loan_type', \Illuminate\Support\Facades\DB::raw('count(*) as loan_count'), \Illuminate\Support\Facades\DB::raw('sum(principal) as total_amount'))
            ->whereIn('status', ['Active', 'Closed'])
            ->groupBy('loan_type')
            ->get();

        return $this->successResponse([
            'pending_approvals_count' => $pendingApprovals,
            'total_active_portfolio' => $totalActivePortfolio,
            'target_disbursement' => $targetDisbursement,
            'current_month_disbursed' => $currentMonthDisbursed,
            'target_percentage' => min(100.00, $targetPercentage),
            'team_portfolio' => $teamPortfolio,
            'alerts' => [
                'high_value_loans_count' => Loan::where('status', 'Pending')->where('principal', '>=', 1000000)->count(),
                'kyc_pending_count' => \App\Models\User::where('role', 'user')->where('kyc_status', 'Pending')->count(),
            ]
        ], 'Manager dashboard stats retrieved successfully.');
    }
}
