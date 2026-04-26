<?php

use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\LoginController;
use App\Http\Controllers\Api\LogoutController;
use App\Http\Controllers\Api\RegisterController;
use App\Http\Controllers\Api\ResendVerificationEmailController;
use Illuminate\Support\Facades\Route;

Route::post('/register', RegisterController::class)->name('api.register');
Route::post('/login', LoginController::class)->name('api.login');
Route::post('/email/verification-notification', ResendVerificationEmailController::class)->name('api.verification.send');

Route::middleware(['auth:api', 'verified'])->group(function (): void {
	Route::get('/dashboard', DashboardController::class)->name('api.dashboard');
	Route::post('/logout', LogoutController::class)->name('api.logout');
});
