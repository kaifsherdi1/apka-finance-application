<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api/v1',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Register custom middleware aliases
        $middleware->alias([
            'role' => \App\Http\Middleware\RoleMiddleware::class,
            'kyc.verified' => \App\Http\Middleware\EnsureKYCVerified::class,
            'throttle.sensitive' => \App\Http\Middleware\RateLimitSensitive::class,
        ]);

        // Sanctum stateful middleware for SPA authentication if needed
        $middleware->statefulApi();
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Global JSON API Exception Handler
        $exceptions->render(function (\Throwable $e, $request) {
            if ($request->is('api/*')) {
                $statusCode = method_exists($e, 'getStatusCode') ? $e->getStatusCode() : 400;
                
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage() ?: 'An error occurred on the server.',
                ], $statusCode ?: 500);
            }
        });
    })->create();
