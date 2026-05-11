<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Http\Requests\Loan\LoanApplicationRequest;
use App\Models\Loan;
use App\Services\LoanService;
use App\Services\ExportService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class LoanController extends Controller
{
    use ApiResponse;

    protected LoanService $loanService;
    protected ExportService $exportService;

    public function __construct(LoanService $loanService, ExportService $exportService)
    {
        $this->loanService = $loanService;
        $this->exportService = $exportService;
    }

    /**
     * Retrieve own applied loans.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $loans = Loan::where('user_id', $user->id)->orderBy('id', 'desc')->get();
        return $this->successResponse($loans, 'Your loans retrieved.');
    }

    /**
     * Apply for a new loan.
     */
    public function apply(LoanApplicationRequest $request): JsonResponse
    {
        $user = $request->user();

        // Middleware kyc.verified already handles KYC verification, but add secondary check for absolute safety
        if ($user->kyc_status !== 'Verified') {
            return $this->errorResponse("Your KYC status is {$user->kyc_status}. You cannot apply for loans until your KYC is Verified.", 403);
        }

        $principal = floatval($request->principal);
        $rate = floatval($request->interest_rate);
        $tenure = intval($request->tenure_months);

        // Perform EMI calculations
        $emi = $this->loanService->calculateEMI($principal, $rate, $tenure);
        $totalPayable = round($emi * $tenure, 2);
        $totalInterest = round($totalPayable - $principal, 2);

        $loan = Loan::create([
            'user_id' => $user->id,
            'loan_type' => $request->loan_type,
            'principal' => $principal,
            'interest_rate' => $rate,
            'tenure_months' => $tenure,
            'monthly_emi' => $emi,
            'total_interest' => $totalInterest,
            'total_payable' => $totalPayable,
            'amount_paid' => 0.00,
            'outstanding_balance' => $totalPayable,
            'status' => 'Pending',
        ]);

        return $this->successResponse($loan, 'Loan application submitted successfully. Pending portfolio review.', 201);
    }

    /**
     * Retrieve single loan details.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $loan = Loan::where('user_id', $user->id)->with('emiSchedules')->find($id);

        if (!$loan) {
            return $this->errorResponse('Loan not found or unauthorized access.', 404);
        }

        return $this->successResponse($loan, 'Loan details retrieved.');
    }

    /**
     * Retrieve the amortization installment schedule for a loan.
     */
    public function emiSchedule(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $loan = Loan::where('user_id', $user->id)->find($id);

        if (!$loan) {
            return $this->errorResponse('Loan not found or unauthorized access.', 404);
        }

        $schedule = $loan->emiSchedules()->orderBy('installment_number', 'asc')->get();
        return $this->successResponse($schedule, 'Loan amortization schedule retrieved.');
    }

    /**
     * Export single loan statement to PDF.
     */
    public function exportPDF(Request $request, int $id)
    {
        $user = $request->user();
        $loan = Loan::where('user_id', $user->id)->with('emiSchedules')->find($id);

        if (!$loan) {
            return $this->errorResponse('Loan not found or unauthorized access.', 404);
        }

        $pdf = Pdf::loadView('exports.loan_statement', compact('loan', 'user'))
                  ->setPaper('a4', 'portrait');

        return $pdf->download("ApkaFinance-Loan-Statement-LN-" . str_pad($loan->id, 4, '0', STR_PAD_LEFT) . ".pdf");
    }
}
