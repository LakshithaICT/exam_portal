<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class TokenAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        if (!$token) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        $actor = cache()->get('api_token_'.hash('sha256', $token));
        if (!$actor) {
            return response()->json(['message' => 'Invalid or expired token'], 401);
        }

        $request->attributes->set('actor', $actor);

        $role = $actor['role'] ?? '';
        $path = $request->path();
        $method = $request->method();

        if ($role === 'student') {
            $allowed = $method === 'POST' && in_array($path, [
                'api/proctor/heartbeat',
                'api/proctor/tabs',
                'api/proctor/webrtc/offer',
                'api/proctor/webrtc/ice-candidate',
            ], true)
                || $method === 'GET' && (
                    str_starts_with($path, 'api/proctor/webrtc/answer/')
                    || str_starts_with($path, 'api/proctor/webrtc/ice-candidates/')
                );

            if (!$allowed) {
                return response()->json(['message' => 'Forbidden'], 403);
            }
        }

        if ($role === 'proctor') {
            $allowed = str_starts_with($path, 'api/proctor/')
                || str_starts_with($path, 'api/proctor-flags')
                || ($path === 'api/students' && $method === 'GET');
            if (!$allowed) {
                return response()->json(['message' => 'Forbidden'], 403);
            }
        }

        return $next($request);
    }
}
