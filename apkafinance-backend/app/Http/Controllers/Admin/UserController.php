<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateUserRequest;
use App\Models\User;
use App\Models\Account;
use App\Services\ImportService;
use App\Services\ExportService;
use App\Traits\ApiResponse;
use App\Traits\HasDuplicateCheck;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    use ApiResponse, HasDuplicateCheck;

    protected ImportService $importService;
    protected ExportService $exportService;

    public function __construct(ImportService $importService, ExportService $exportService)
    {
        $this->importService = $importService;
        $this->exportService = $exportService;
    }

    /**
     * Display a listing of users with search, sort, and paginations.
     */
    public function index(Request $request): JsonResponse
    {
        $search = $request->query('search');
        $sortField = $request->query('sort', 'id');
        $sortOrder = $request->query('order', 'asc');
        $perPage = $request->query('per_page', 10);
        
        // Allowed filters
        $city = $request->query('city');
        $gender = $request->query('gender');
        $kycStatus = $request->query('kyc_status');
        $minSalary = $request->query('min_salary');
        $maxSalary = $request->query('max_salary');
        $minCredit = $request->query('min_credit');
        $maxCredit = $request->query('max_credit');

        $query = User::with('account');

        // Apply filters
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%")
                  ->orWhere('city', 'like', "%{$search}%");
            });
        }

        if ($city) {
            $query->where('city', $city);
        }

        if ($gender) {
            $query->where('gender', $gender);
        }

        if ($kycStatus) {
            $query->where('kyc_status', $kycStatus);
        }

        if ($minSalary !== null) {
            $query->where('salary', '>=', floatval($minSalary));
        }

        if ($maxSalary !== null) {
            $query->where('salary', '<=', floatval($maxSalary));
        }

        if ($minCredit !== null) {
            $query->where('credit_score', '>=', intval($minCredit));
        }

        if ($maxCredit !== null) {
            $query->where('credit_score', '<=', intval($maxCredit));
        }

        // Apply sorting
        $allowedSorts = ['id', 'name', 'email', 'phone', 'salary', 'credit_score', 'city', 'created_at'];
        if (in_array($sortField, $allowedSorts)) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('id', 'asc');
        }

        $users = $query->paginate($perPage);

        return $this->paginatedResponse($users, 'Users loaded successfully.');
    }

    /**
     * Store a newly created user along with a matching bank account balance.
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        // Double-safety duplicate check on encrypted parameters (Aadhaar + PAN)
        if ($this->checkDuplicateValue('aadhaar_number', $request->aadhaar_number)) {
            return $this->errorResponse('Validation error', 422, ['aadhaar_number' => ['Aadhaar number already exists.']]);
        }
        if ($this->checkDuplicateValue('pan_number', $request->pan_number)) {
            return $this->errorResponse('Validation error', 422, ['pan_number' => ['PAN number already exists.']]);
        }

        $user = DB::transaction(function () use ($request) {
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'phone' => $request->phone,
                'password' => Hash::make($request->password),
                'role' => $request->role,
                'date_of_birth' => $request->date_of_birth,
                'gender' => $request->gender,
                'aadhaar_number' => $request->aadhaar_number,
                'pan_number' => $request->pan_number,
                'bank_name' => $request->bank_name,
                'bank_account_number' => $request->bank_account_number,
                'ifsc_code' => $request->ifsc_code,
                'account_type' => $request->account_type,
                'salary' => $request->salary,
                'transaction_limit' => $request->transaction_limit,
                'kyc_status' => $request->kyc_status,
                'address_line_1' => $request->address_line_1,
                'address_line_2' => $request->address_line_2,
                'city' => $request->city,
                'state' => $request->state,
                'country' => $request->country,
                'postal_code' => $request->postal_code,
                'occupation' => $request->occupation,
                'company_name' => $request->company_name,
            ]);

            // Create bank account
            Account::create([
                'user_id' => $user->id,
                'account_number' => $user->bank_account_number,
                'account_type' => $user->account_type,
                'balance' => 0.00, // standard newly created
                'currency' => 'INR',
                'is_active' => true,
            ]);

            return $user;
        });

        return $this->successResponse($user->load('account'), 'User created successfully.', 201);
    }

    /**
     * Show a detailed user profile along with accounts, loans, and transaction history.
     */
    public function show(int $id): JsonResponse
    {
        $user = User::with(['account', 'loans', 'transactions', 'kycDocuments', 'creditScores'])->find($id);

        if (!$user) {
            return $this->errorResponse('User not found.', 404);
        }

        return $this->successResponse($user, 'User details loaded.');
    }

    /**
     * Update user profile records.
     */
    public function update(UpdateUserRequest $request, int $id): JsonResponse
    {
        $user = User::find($id);

        if (!$user) {
            return $this->errorResponse('User not found.', 404);
        }

        // Double safety duplicate check for encrypted elements
        if ($this->checkDuplicateValue('aadhaar_number', $request->aadhaar_number, $user->id)) {
            return $this->errorResponse('Validation error', 422, ['aadhaar_number' => ['Aadhaar number already exists.']]);
        }
        if ($this->checkDuplicateValue('pan_number', $request->pan_number, $user->id)) {
            return $this->errorResponse('Validation error', 422, ['pan_number' => ['PAN number already exists.']]);
        }

        $data = $request->validated();
        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        // Synchronize linked bank account number if modified
        $account = Account::where('user_id', $user->id)->first();
        if ($account) {
            $account->update([
                'account_number' => $user->bank_account_number,
                'account_type' => $user->account_type,
            ]);
        }

        return $this->successResponse($user->load('account'), 'User updated successfully.');
    }

    /**
     * Remove a user (Soft Deletes).
     */
    public function destroy(int $id): JsonResponse
    {
        $user = User::find($id);

        if (!$user) {
            return $this->errorResponse('User not found.', 404);
        }

        $user->delete(); // Automatically triggers Eloquent soft delete

        return $this->successResponse(null, 'User soft-deleted successfully.');
    }

    /**
     * Real-time duplicate check API.
     */
    public function checkDuplicate(Request $request): JsonResponse
    {
        $field = $request->query('field');
        $value = $request->query('value');
        $excludeId = $request->query('exclude_id');

        if (!$field || !$value) {
            return $this->errorResponse('Missing field or value parameter.');
        }

        $isDuplicate = $this->checkDuplicateValue($field, $value, $excludeId);

        return response()->json([
            'success' => true,
            'duplicate' => $isDuplicate,
        ]);
    }

    /**
     * Preview CSV upload before final import.
     */
    public function importPreview(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:2048']
        ]);

        $file = $request->file('file');
        $csvContent = file_get_contents($file->getRealPath());

        $preview = $this->importService->previewCSV($csvContent);

        return response()->json($preview);
    }

    /**
     * Process actual CSV bulk upload list.
     */
    public function importConfirm(Request $request): JsonResponse
    {
        $request->validate([
            'records' => ['required', 'array'],
        ]);

        $imported = $this->importService->importCSV($request->records);

        return $this->successResponse(['imported_count' => $imported], "Bulk import processed successfully. Loaded {$imported} users.");
    }

    /**
     * Trigger PDF export of all users.
     */
    public function exportPDF()
    {
        $users = User::all();
        return $this->exportService->exportUsersPDF($users);
    }

    /**
     * Trigger Excel spreadsheet export of all users.
     */
    public function exportExcel()
    {
        $users = User::all();
        return $this->exportService->exportUsersExcel($users);
    }
}
