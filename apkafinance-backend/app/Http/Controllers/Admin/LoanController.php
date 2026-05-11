<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Loan;
use App\Models\Account;
use App\Models\EMISchedule;
use App\Services\LoanService;
use App\Services\TransactionService;
use App\Services\ExportService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LoanController extends Controller
{
    use ApiResponse;

    protected LoanService $loanService;
    protected TransactionService $transactionService;
    protected ExportService $exportService;

    public function __construct(LoanService $loanService, TransactionService $transactionService, ExportService $exportService)
    {
        $this->loanService = $loanService;
        $this->transactionService = $transactionService;
        $this->exportService = $exportService;
    }

    /**
     * Display listing of all loans (with borrower relationships).
     */
    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        $loanType = $request->query('loan_type');
        $search = $request->query('search');

        $query = Loan::with('user');

        if ($status) {
            $query->where('status', $status);
        }

        if ($loanType) {
            $query->where('loan_type', $loanType);
        }

        if ($search) {
            $query->whereHas('user', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $loans = $query->orderBy('id', 'desc')->paginate($request->query('per_page', 10));

        return $this->paginatedResponse($loans, 'Loans list retrieved.');
    }

    /**
     * Approve a loan, disburse funds directly to bank account, and amortize the EMI schedules.
     */
    public function approve(Request $request, int $id): JsonResponse
    {
        $loan = Loan::with('user')->find($id);

        if (!$loan) {
            return $this->errorResponse('Loan not found.', 404);
        }

        if ($loan->status !== 'Pending') {
            return $this->errorResponse('Only Pending loans can be approved.', 400);
        }

        $user = $loan->user;
        $account = Account::where('user_id', $user->id)->where('is_active', true)->first();

        if (!$account) {
            return $this->errorResponse('User does not have an active checking bank account to disburse funds.', 400);
        }

        try {
            DB::transaction(function () use ($loan, $account, $user, $request) {
                // 1. Mark Loan as Active and Disbursed
                $loan->update([
                    'status' => 'Active',
                    'disbursed_at' => now(),
                    'approved_by' => $request->user()->id,
                ]);

                // 2. Disburse funds (Credit checking account balance)
                $this->transactionService->credit(
                    $account,
                    $loan->principal,
                    'Transfer',
                    "Disbursement of {$loan->loan_type} Loan #LN-" . str_pad($loan->id, 4, '0', STR_PAD_LEFT),
                    $loan->id
                );

                // 3. Generate and seed EMISchedule installments
                $schedule = $this->loanService->generateAmortizationSchedule($loan);

                foreach ($schedule as $inst) {
                    EMISchedule::create([
                        'loan_id' => $loan->id,
                        'installment_number' => $inst['installment_number'],
                        'due_date' => $inst['due_date'],
                        'principal_component' => $inst['principal_component'],
                        'interest_component' => $inst['interest_component'],
                        'emi_amount' => $inst['emi_amount'],
                        'status' => 'Pending',
                    ]);
                }
            });

            return $this->successResponse($loan->load('emiSchedules'), "Loan approved successfully. ₹" . number_format($loan->principal, 2) . " disbursed to account: {$account->account_number}. Amortization schedule populated.");

        } catch (\Throwable $e) {
            return $this->errorResponse('Loan approval failed: ' . $e->getMessage());
        }
    }

    /**
     * Reject a pending loan application.
     */
    public function reject(Request $request, int $id): JsonResponse
    {
        $loan = Loan::find($id);

        if (!$loan) {
            return $this->errorResponse('Loan not found.', 404);
        }

        if ($loan->status !== 'Pending') {
            return $this->errorResponse('Only Pending loans can be rejected.', 400);
        }

        $loan->update([
            'status' => 'Rejected',
            'approved_by' => $request->user()->id,
        ]);

        return $this->successResponse($loan, 'Loan application has been rejected.');
    }

    /**
     * Trigger PDF download of loans portfolio.
     */
    public function exportPDF()
    {
        $loans = Loan::with('user')->get();
        return $this->exportService->exportLoansPDF($loans);
    }

    /**
     * Trigger Excel download of loans portfolio.
     */
    public function exportExcel()
    {
        $loans = Loan::with('user')->get();
        return $this->exportService->exportLoansExcel($loans);
    }
}
