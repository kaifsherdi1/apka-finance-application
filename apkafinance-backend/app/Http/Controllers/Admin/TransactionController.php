<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    use ApiResponse;

    /**
     * Display a paginated list of all ledger transactions.
     */
    public function index(Request $request): JsonResponse
    {
        $type = $request->query('type');
        $category = $request->query('category');
        $search = $request->query('search');

        $query = Transaction::with(['user', 'account']);

        if ($type) {
            $query->where('type', $type);
        }

        if ($category) {
            $query->where('category', $category);
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('reference_number', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%");
                  });
            });
        }

        $transactions = $query->orderBy('id', 'desc')->paginate($request->query('per_page', 10));

        return $this->paginatedResponse($transactions, 'Ledger transactions loaded.');
    }
}
