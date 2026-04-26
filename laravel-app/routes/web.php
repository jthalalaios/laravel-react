<?php

use App\Http\Controllers\Auth\VerifyEmailController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
	return response()->json([
		'message' => 'Laravel API is running.',
	]);
})->name('home');

Route::get('/email/verify/{id}/{hash}', VerifyEmailController::class)
	->middleware(['signed', 'throttle:6,1'])
	->name('verification.verify');
