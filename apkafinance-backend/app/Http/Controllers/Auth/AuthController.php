<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use App\Models\Account;
use App\Services\CreditScoreService;
use App\Traits\ApiResponse;
use App\Traits\HasDuplicateCheck;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    use ApiResponse, HasDuplicateCheck;

    /**
     * Authenticate user, issue Sanctum tokens with role abilities.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->only('email', 'password');

        if (!Auth::attempt($credentials)) {
            return $this->errorResponse('Invalid email or password credentials.', 401);
        }

        $user = Auth::user();
        
        // Define abilities based on roles
        $abilities = $this->getAbilitiesForRole($user->role);

        // Generate Sanctum token
        $token = $user->createToken('AuthToken', $abilities)->plainTextToken;

        return $this->successResponse([
            'user' => $user->load('account'),
            'token' => $token,
            'role' => $user->role,
            'abilities' => $abilities,
        ], 'Logged in successfully.');
    }

    /**
     * Register a new user, auto-generate checking account and baseline credit score.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        // 1. Double check uniqueness on encrypted fields (Aadhaar + PAN)
        if ($this->checkDuplicateValue('aadhaar_number', $request->aadhaar_number)) {
            return $this->errorResponse('Validation error', 422, ['aadhaar_number' => ['Aadhaar number already exists.']]);
        }
        if ($this->checkDuplicateValue('pan_number', $request->pan_number)) {
            return $this->errorResponse('Validation error', 422, ['pan_number' => ['PAN number already exists.']]);
        }

        // 2. Create User
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'password' => Hash::make($request->password),
            'role' => 'user', // Always register as 'user'
            'date_of_birth' => $request->date_of_birth,
            'gender' => $request->gender,
            'aadhaar_number' => $request->aadhaar_number,
            'pan_number' => $request->pan_number,
            
            'bank_name' => $request->bank_name,
            'bank_account_number' => $request->bank_account_number,
            'ifsc_code' => $request->ifsc_code,
            'account_type' => $request->account_type,
            
            'salary' => $request->salary,
            'credit_score' => 300, // Baseling poor score before evaluation
            'address_line_1' => $request->address_line_1,
            'address_line_2' => $request->address_line_2,
            'city' => $request->city,
            'state' => $request->state,
            'country' => $request->country,
            'postal_code' => $request->postal_code,
            'occupation' => $request->occupation,
            'company_name' => $request->company_name,
            'transaction_limit' => 500000.00, // Standard 5 Lakhs limit
            'kyc_status' => 'Pending'
        ]);

        // 3. Create linked bank Account record with initial balance
        Account::create([
            'user_id' => $user->id,
            'account_number' => $user->bank_account_number,
            'account_type' => $user->account_type,
            'balance' => 5000.00, // Auto-funded promotional deposit
            'currency' => 'INR',
            'is_active' => true,
        ]);

        // 4. Calculate baseline Credit Score
        $creditScoreService = new CreditScoreService();
        $creditScoreService->evaluateCreditScore($user);

        // 5. Issue token
        $abilities = $this->getAbilitiesForRole($user->role);
        $token = $user->createToken('AuthToken', $abilities)->plainTextToken;

        return $this->successResponse([
            'user' => $user->load('account'),
            'token' => $token,
            'role' => $user->role,
            'abilities' => $abilities,
        ], 'Registered successfully.', 201);
    }

    /**
     * Revoke tokens and logout user.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return $this->successResponse(null, 'Logged out successfully.');
    }

    /**
     * Refresh session - fetch active authenticated user profile.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        return $this->successResponse([
            'user' => $user->load('account'),
            'abilities' => $this->getAbilitiesForRole($user->role),
        ], 'User profile retrieved.');
    }

    /**
     * Map User Roles to Sanctum Token Abilities.
     */
    private function getAbilitiesForRole(string $role): array
    {
        return match ($role) {
            'admin' => ['*'],
            'manager' => ['users:read', 'loans:approve', 'reports:read'],
            'accountant' => ['transactions:*', 'emi:*', 'reports:*'],
            default => ['loans:apply', 'loans:read:own', 'transactions:read:own', 'profile:update'],
        };
    }
}
