<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\auth\LoginRequest;
use App\Http\Requests\auth\RegisterRequest;
use App\Http\Requests\auth\ResendEmailRequest;
use App\Http\Resources\auth\AuthResource;
use App\Http\Resources\GeneralResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(RegisterRequest $request)
    {
        $validated_data = $request->validated();
        $user = User::create($validated_data);
        $user->sendEmailVerificationNotification();

        return (new AuthResource($user))
            ->withMessage(__('auth_messages.register_success'))
            ->response()
            ->setStatusCode(200);
    }

    public function resendEmail(ResendEmailRequest $request)
    {
        $user = User::where('email', $request->validated('email'))->first();

        if (! $user) {
              return (new GeneralResource(null))
                ->withMessage(__('auth_messages.user_not_found'))
                ->response()
                ->setStatusCode(422);
        }

        if ($user->hasVerifiedEmail()) {
            return (new GeneralResource(null))
                ->withMessage(__('auth_messages.already_verified'))
                ->response()
                ->setStatusCode(200);
        }

        $user->sendEmailVerificationNotification();

        return (new GeneralResource(null))
            ->withMessage(__('auth_messages.verification_sent'))
            ->response()
            ->setStatusCode(200);
    }

    public function login(LoginRequest $request)
    {
        $credentials = $request->validated();

        $user = User::where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return (new GeneralResource(null))
                ->withMessage(__('auth_messages.invalid_credentials'))
                ->response()
                ->setStatusCode(422);
        }

        if (! $user->hasVerifiedEmail()) {
            return (new GeneralResource(null))
                ->withMessage(__('auth_messages.verify_email_first'))
                ->response()
                ->setStatusCode(422);
        }

        $token = $user->createToken('react-frontend');

        return (new AuthResource($user))
            ->withExtra([
                'access_token' => $token->accessToken,
                'token_type'   => 'Bearer',
            ])
            ->withMessage(__('auth_messages.login_success'))
            ->response()
            ->setStatusCode(200);
    }

    public function logout(Request $request)
    {
        $request->user()?->token()?->revoke();

        return (new GeneralResource(null))
            ->withMessage(__('auth_messages.logout_success'))
            ->response()
            ->setStatusCode(200);
    }
}
