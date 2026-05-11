<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    use ApiResponse;

    /**
     * Retrieve authenticated user checking account details.
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $account = Account::where('user_id', $user->id)->where('is_active', true)->first();

        if (!$account) {
            return $this->errorResponse('No active checking bank account found for this user.', 404);
        }

        return $this->successResponse($account, 'Account details loaded.');
    }
}
