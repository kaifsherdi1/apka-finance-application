<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureKYCVerified
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.'
            ], 401);
        }

        if ($user->kyc_status !== 'Verified') {
            return response()->json([
                'success' => false,
                'message' => 'Your KYC verification is ' . $user->kyc_status . '. You cannot perform this action until your KYC is Verified.',
                'kyc_status' => $user->kyc_status
            ], 403);
        }

        return $next($request);
    }
}
