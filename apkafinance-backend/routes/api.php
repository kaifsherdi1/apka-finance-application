<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\ProfileController;

// -------------------------------------------------------------
// Public Auth Endpoints (throttled against brute-force)
// -------------------------------------------------------------
Route::middleware(['throttle.sensitive:auth-login,5,1'])->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
});

// -------------------------------------------------------------
// Authenticated Protected API Endpoints (Sanctum Secure)
// -------------------------------------------------------------
Route::middleware(['auth:sanctum'])->group(function () {
    
    // Auth Session
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Profile Settings & KYC Upload
    Route::put('/user/profile', [ProfileController::class, 'updateProfile']);
    Route::post('/user/kyc/upload', [ProfileController::class, 'uploadKYC']);

    // =========================================================
    // ROLE: STANDARD USER ENDPOINTS
    // =========================================================
    Route::middleware(['role:user'])->group(function () {
        Route::get('/user/dashboard/stats', [\App\Http\Controllers\User\DashboardController::class, 'stats']);
        Route::get('/user/account', [\App\Http\Controllers\User\AccountController::class, 'show']);
        Route::get('/user/transactions', [\App\Http\Controllers\User\TransactionController::class, 'index']);
        
        // Loans (apply is KYC guarded and throttled against double submissions)
        Route::get('/user/loans', [\App\Http\Controllers\User\LoanController::class, 'index']);
        Route::post('/user/loans/apply', [\App\Http\Controllers\User\LoanController::class, 'apply'])
            ->middleware(['kyc.verified', 'throttle.sensitive:loan-apply,3,1']);
            
        Route::get('/user/loans/{id}', [\App\Http\Controllers\User\LoanController::class, 'show']);
        Route::get('/user/loans/{id}/schedule', [\App\Http\Controllers\User\LoanController::class, 'emiSchedule']);
        Route::get('/user/loans/{id}/export/pdf', [\App\Http\Controllers\User\LoanController::class, 'exportPDF']);
    });

    // =========================================================
    // ROLE: ACCOUNTANT ENDPOINTS
    // =========================================================
    Route::middleware(['role:accountant'])->group(function () {
        Route::get('/accountant/dashboard/stats', [\App\Http\Controllers\Accountant\DashboardController::class, 'stats']);
        Route::get('/accountant/emi/due-today', [\App\Http\Controllers\Accountant\EMIController::class, 'dueToday']);
        Route::get('/accountant/emi/overdue', [\App\Http\Controllers\Accountant\EMIController::class, 'overdue']);
        Route::post('/accountant/emi/{id}/remind', [\App\Http\Controllers\Accountant\EMIController::class, 'remind']);
    });

    // =========================================================
    // ROLE: MANAGER ENDPOINTS
    // =========================================================
    Route::middleware(['role:manager'])->group(function () {
        Route::get('/manager/dashboard/stats', [\App\Http\Controllers\Manager\DashboardController::class, 'stats']);
        Route::get('/manager/loans/pending-approvals', [\App\Http\Controllers\Manager\LoanApprovalController::class, 'pendingApprovals']);
        Route::post('/manager/loans/{id}/approve', [\App\Http\Controllers\Manager\LoanApprovalController::class, 'approve']);
        Route::post('/manager/loans/{id}/reject', [\App\Http\Controllers\Admin\LoanController::class, 'reject']); // Reuses reject logic
    });

    // =========================================================
    // ROLE: ADMINISTRATOR ENDPOINTS
    // =========================================================
    Route::middleware(['role:admin'])->group(function () {
        // Analytics & Cache Clearing
        Route::get('/admin/dashboard/stats', [\App\Http\Controllers\Admin\DashboardController::class, 'stats']);
        Route::post('/admin/dashboard/clear-cache', [\App\Http\Controllers\Admin\DashboardController::class, 'clearCache']);

        // Users Management CRUD
        Route::get('/admin/users', [\App\Http\Controllers\Admin\UserController::class, 'index']);
        Route::post('/admin/users', [\App\Http\Controllers\Admin\UserController::class, 'store']);
        Route::get('/admin/users/check-duplicate', [\App\Http\Controllers\Admin\UserController::class, 'checkDuplicate']);
        
        // Bulk CSV
        Route::post('/admin/users/import/preview', [\App\Http\Controllers\Admin\UserController::class, 'importPreview']);
        Route::post('/admin/users/import/confirm', [\App\Http\Controllers\Admin\UserController::class, 'importConfirm']);
        
        // Bulk Exports
        Route::get('/admin/users/export/pdf', [\App\Http\Controllers\Admin\UserController::class, 'exportPDF']);
        Route::get('/admin/users/export/excel', [\App\Http\Controllers\Admin\UserController::class, 'exportExcel']);

        Route::get('/admin/users/{user}', [\App\Http\Controllers\Admin\UserController::class, 'show']);
        Route::put('/admin/users/{user}', [\App\Http\Controllers\Admin\UserController::class, 'update']);
        Route::delete('/admin/users/{user}', [\App\Http\Controllers\Admin\UserController::class, 'destroy']);

        // Loans Management
        Route::get('/admin/loans', [\App\Http\Controllers\Admin\LoanController::class, 'index']);
        Route::post('/admin/loans/{id}/approve', [\App\Http\Controllers\Admin\LoanController::class, 'approve']);
        Route::post('/admin/loans/{id}/reject', [\App\Http\Controllers\Admin\LoanController::class, 'reject']);
        Route::get('/admin/loans/export/pdf', [\App\Http\Controllers\Admin\LoanController::class, 'exportPDF']);
        Route::get('/admin/loans/export/excel', [\App\Http\Controllers\Admin\LoanController::class, 'exportExcel']);

        // Global Ledger Audits
        Route::get('/admin/transactions', [\App\Http\Controllers\Admin\TransactionController::class, 'index']);
    });
});
