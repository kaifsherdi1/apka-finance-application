<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    use ApiResponse;

    /**
     * Retrieve a list of own transactions.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $type = $request->query('type');
        $category = $request->query('category');

        $query = Transaction::where('user_id', $user->id);

        if ($type) {
            $query->where('type', $type);
        }

        if ($category) {
            $query->where('category', $category);
        }

        $transactions = $query->orderBy('id', 'desc')->paginate($request->query('per_page', 10));

        return $this->paginatedResponse($transactions, 'Your ledger transactions retrieved.');
    }
}
