<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Models\EMISchedule;
use App\Services\NotificationService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Carbon\Carbon;

class EMIController extends Controller
{
    use ApiResponse;

    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Retrieve a list of EMIs due today.
     */
    public function dueToday(Request $request): JsonResponse
    {
        $schedules = EMISchedule::with('loan.user')
            ->where('status', 'Pending')
            ->whereDate('due_date', Carbon::today())
            ->orderBy('id', 'asc')
            ->paginate($request->query('per_page', 10));

        return $this->paginatedResponse($schedules, 'EMIs due today retrieved.');
    }

    /**
     * Retrieve a list of overdue EMIs.
     */
    public function overdue(Request $request): JsonResponse
    {
        $schedules = EMISchedule::with('loan.user')
            ->where('status', 'Overdue')
            ->orderBy('due_date', 'asc')
            ->paginate($request->query('per_page', 10));

        return $this->paginatedResponse($schedules, 'Overdue EMIs list retrieved.');
    }

    /**
     * Send a reminder notification to a borrower about a specific EMI.
     */
    public function remind(Request $request, int $id): JsonResponse
    {
        $schedule = EMISchedule::with('loan.user')->find($id);

        if (!$schedule) {
            return $this->errorResponse('EMI schedule record not found.', 404);
        }

        $loan = $schedule->loan;
        $user = $loan->user;

        if (!$user) {
            return $this->errorResponse('Borrower user profile not found.', 404);
        }

        // Trigger notification simulation
        $this->notificationService->sendEMIReminder($user, $loan, $schedule);

        return $this->successResponse(null, "Reminder successfully sent to {$user->name} for EMI installment #{$schedule->installment_number}.");
    }
}
