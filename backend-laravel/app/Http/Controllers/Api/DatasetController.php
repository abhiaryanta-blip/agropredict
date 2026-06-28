<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DatasetController extends Controller
{
    protected string $mlUrl;

    public function __construct()
    {
        $this->mlUrl = config('services.ml.url', 'http://localhost:5000');
    }

    // ─── Dataset Upload ────────────────────────────────────────────────────────
    public function upload(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:51200',
        ]);

        try {
            $response = Http::timeout(30)
                ->attach('file', file_get_contents($request->file('file')->getRealPath()), $request->file('file')->getClientOriginalName())
                ->post("{$this->mlUrl}/dataset/upload");

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Dataset upload error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'ML Service unreachable.'], 503);
        }
    }

    // ─── Dataset Stats ─────────────────────────────────────────────────────────
    public function stats()
    {
        try {
            $response = Http::timeout(10)->get("{$this->mlUrl}/dataset/stats");
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Dataset stats error: ' . $e->getMessage());
            return response()->json(['exists' => false, 'message' => 'ML Service unreachable.'], 503);
        }
    }

    // ─── Dataset Preview ───────────────────────────────────────────────────────
    public function preview(Request $request)
    {
        try {
            $response = Http::timeout(15)->get("{$this->mlUrl}/dataset/preview", [
                'page'     => $request->query('page', 1),
                'per_page' => $request->query('per_page', 50),
                'search'   => $request->query('search', ''),
                'sort'     => $request->query('sort', ''),
                'dir'      => $request->query('dir', 'asc'),
            ]);
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Dataset preview error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'ML Service unreachable.'], 503);
        }
    }

    // ─── Delete Row ────────────────────────────────────────────────────────────
    public function deleteRow(Request $request, int $index)
    {
        try {
            $response = Http::timeout(10)->delete("{$this->mlUrl}/dataset/row/{$index}");
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Dataset delete row error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'ML Service unreachable.'], 503);
        }
    }

    // ─── Retrain Model ─────────────────────────────────────────────────────────
    public function retrain()
    {
        try {
            $response = Http::timeout(10)->post("{$this->mlUrl}/dataset/retrain");
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Retrain error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'ML Service unreachable.'], 503);
        }
    }

    // ─── Retrain Status / Logs ─────────────────────────────────────────────────
    public function retrainStatus()
    {
        try {
            $response = Http::timeout(10)->get("{$this->mlUrl}/dataset/retrain/status");
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Retrain status error: ' . $e->getMessage());
            return response()->json(['status' => 'error', 'logs' => [], 'message' => 'ML Service unreachable.'], 503);
        }
    }

    // ─── Model Information ─────────────────────────────────────────────────────
    public function modelInfo()
    {
        try {
            $response = Http::timeout(10)->get("{$this->mlUrl}/model/info");
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Model info error: ' . $e->getMessage());
            return response()->json(['model_exists' => false, 'message' => 'ML Service unreachable.'], 503);
        }
    }

    // ─── Crop Images List ──────────────────────────────────────────────────────
    public function cropImages()
    {
        try {
            $response = Http::timeout(10)->get("{$this->mlUrl}/crops/images");
            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Crop images list error: ' . $e->getMessage());
            return response()->json(['success' => false, 'crops' => [], 'message' => 'ML Service unreachable.'], 503);
        }
    }

    // ─── Upload Crop Image ─────────────────────────────────────────────────────
    public function uploadCropImage(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp|max:5120',
            'crop' => 'required|string|max:100',
        ]);

        try {
            $response = Http::timeout(20)
                ->attach('file', file_get_contents($request->file('file')->getRealPath()), $request->file('file')->getClientOriginalName())
                ->post("{$this->mlUrl}/crops/image", ['crop' => $request->input('crop')]);

            return response()->json($response->json(), $response->status());
        } catch (\Exception $e) {
            Log::error('Crop image upload error: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'ML Service unreachable.'], 503);
        }
    }
}
