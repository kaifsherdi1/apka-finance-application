<?php

namespace App\Http\Controllers\Manager;

use App\Http\Controllers\Controller;
use App\Models\Loan;
use App\Http\Controllers\Admin\LoanController;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LoanApprovalController extends Controller
{
    use ApiResponse;

    protected LoanController $adminLoanController;

    public function __construct(LoanController $adminLoanController)
    {
        $this->adminLoanController = $adminLoanController;
    }

    /**
     * Retrieve a list of all pending loan approvals.
     */
    public function pendingApprovals(Request $request): JsonResponse
    {
        $loans = Loan::with('user')
            ->where('status', 'Pending')
            ->orderBy('id', 'desc')
            ->paginate($request->query('per_page', 10));

        return $this->paginatedResponse($loans, 'Pending loan approvals retrieved.');
    }

    /**
     * Approve a pending loan (reusing disbursement and schedule creation).
     */
    public function approve(Request $request, int $id): JsonResponse
    {
        return $this->adminLoanController->approve($request, $id);
    }
}
