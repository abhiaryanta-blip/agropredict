<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HasilPrediksi;
use App\Models\ClusterInfo;
use App\Services\MlServiceClient;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PredictionController extends Controller
{
    protected $mlClient;

    public function __construct(MlServiceClient $mlClient)
    {
        $this->mlClient = $mlClient;
    }

    /**
     * Store a new crop prediction.
     */
    public function prediksi(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nitrogen'    => 'required|numeric',
            'fosfor'      => 'required|numeric',
            'kalium'      => 'required|numeric',
            'suhu'        => 'required|numeric',
            'kelembaban'  => 'required|numeric',
            'ph'          => 'required|numeric',
            'curah_hujan' => 'required|numeric',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal.',
                'errors'  => $validator->errors()
            ], 422);
        }

        $inputData = $request->only([
            'nitrogen', 'fosfor', 'kalium', 'suhu', 'kelembaban', 'ph', 'curah_hujan'
        ]);

        $prediction = $this->mlClient->predict($inputData);

        if (!$prediction) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghubungi ML Service untuk prediksi.'
            ], 500);
        }

        $hasil = HasilPrediksi::create([
            'user_id'     => $request->user()->id,
            'nitrogen'    => $request->nitrogen,
            'fosfor'      => $request->fosfor,
            'kalium'      => $request->kalium,
            'suhu'        => $request->suhu,
            'kelembaban'  => $request->kelembaban,
            'ph'          => $request->ph,
            'curah_hujan' => $request->curah_hujan,
            'hasil_rf'    => $prediction['hasil_rf'],
            'cluster_id'  => $prediction['cluster_id'],
        ]);

        $hasil->load('clusterInfo');

        return response()->json([
            'success' => true,
            'message' => 'Prediksi berhasil dibuat.',
            'data'    => $hasil
        ], 201);
    }

    /**
     * Get prediction history (scoped by user, admin sees all).
     */
    public function riwayat(Request $request)
    {
        $query = HasilPrediksi::with('clusterInfo', 'user')
            ->orderBy('created_at', 'desc');

        if (!$request->user()->isAdmin()) {
            $query->where('user_id', $request->user()->id);
        }

        $riwayat = $query->get();
        return response()->json($riwayat);
    }

    /**
     * Delete a prediction record.
     */
    public function destroy(Request $request, $id)
    {
        $record = HasilPrediksi::findOrFail($id);

        if (!$request->user()->isAdmin() && $record->user_id !== $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        $record->delete();
        return response()->json(['success' => true, 'message' => 'Data berhasil dihapus.']);
    }
}
