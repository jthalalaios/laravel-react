<?php

use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register'])->name('api.register');
Route::post('/login', [AuthController::class, 'login'])->name('api.login');
Route::post('/email/verification-notification', [AuthController::class, 'resendEmail'])->name('api.verification.send');

Route::middleware(['auth:api', 'verified'])->group(function (): void {
	Route::post('/logout', [AuthController::class, 'logout'])->name('api.logout');

	Route::get('/products', [ProductController::class, 'index'])->name('api.products.index');
	Route::post('/products', [ProductController::class, 'store'])->name('api.products.store');
});
