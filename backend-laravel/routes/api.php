<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PredictionController;
use App\Http\Controllers\Api\ClusterInfoController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DatasetController;

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login',    [AuthController::class, 'login']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me',     [AuthController::class, 'me']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Prediction
    Route::post('/prediksi',           [PredictionController::class, 'prediksi']);
    Route::get('/riwayat',             [PredictionController::class, 'riwayat']);
    Route::delete('/riwayat/{id}',     [PredictionController::class, 'destroy']);

    // Cluster info (GET public to all auth users, PUT admin only)
    Route::get('/cluster-info',        [ClusterInfoController::class, 'index']);
    Route::put('/cluster-info/{id}',   [ClusterInfoController::class, 'update'])
        ->middleware('is_admin');

    // User management (admin only)
    Route::middleware('is_admin')->group(function () {
        Route::get('/users',         [UserController::class, 'index']);
        Route::post('/users',        [UserController::class, 'store']);
        Route::put('/users/{id}',    [UserController::class, 'update']);
        Route::delete('/users/{id}', [UserController::class, 'destroy']);

        // Dataset management
        Route::prefix('dataset')->group(function () {
            Route::post('/upload',          [DatasetController::class, 'upload']);
            Route::get('/stats',            [DatasetController::class, 'stats']);
            Route::get('/preview',          [DatasetController::class, 'preview']);
            Route::delete('/row/{index}',   [DatasetController::class, 'deleteRow']);
            Route::post('/retrain',         [DatasetController::class, 'retrain']);
            Route::get('/retrain/status',   [DatasetController::class, 'retrainStatus']);
            Route::get('/model-info',       [DatasetController::class, 'modelInfo']);
            Route::get('/crops/images',     [DatasetController::class, 'cropImages']);
            Route::post('/crops/image',     [DatasetController::class, 'uploadCropImage']);
        });
    });
});
