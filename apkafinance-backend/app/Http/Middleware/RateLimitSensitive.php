<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;

class RateLimitSensitive
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next, string $keyName = 'sensitive-api', int $maxAttempts = 5, int $decayMinutes = 1): Response
    {
        // Generate a rate limit key based on route name and request IP
        $key = $keyName . ':' . $request->ip();

        if (RateLimiter::tooManyAttempts($key, $maxAttempts)) {
            $seconds = RateLimiter::availableIn($key);
            
            return response()->json([
                'success' => false,
                'message' => "Too many requests. Please try again in {$seconds} seconds.",
                'retry_after_seconds' => $seconds
            ], 429);
        }

        RateLimiter::hit($key, $decayMinutes * 60);

        return $next($request);
    }
}
