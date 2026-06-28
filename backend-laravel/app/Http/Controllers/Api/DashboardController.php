<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HasilPrediksi;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $isAdmin = $user->isAdmin();

        $baseQuery = $isAdmin
            ? HasilPrediksi::query()
            : HasilPrediksi::where('user_id', $user->id);

        // Total predictions
        $totalPrediksi = (clone $baseQuery)->count();

        // Most recommended crop
        $tanamanTerbanyak = (clone $baseQuery)
            ->select('hasil_rf', DB::raw('count(*) as jumlah'))
            ->groupBy('hasil_rf')
            ->orderByDesc('jumlah')
            ->first();

        // Cluster distribution
        $distribusiCluster = (clone $baseQuery)
            ->select('cluster_id', DB::raw('count(*) as jumlah'))
            ->groupBy('cluster_id')
            ->with('clusterInfo') // won't work here
            ->get()
            ->map(fn($item) => [
                'cluster_id' => $item->cluster_id,
                'jumlah'     => $item->jumlah,
            ]);

        // Prediction trend (last 7 days)
        $trenPrediksi = (clone $baseQuery)
            ->select(DB::raw('DATE(created_at) as tanggal'), DB::raw('count(*) as jumlah'))
            ->where('created_at', '>=', now()->subDays(6))
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('tanggal')
            ->get();

        // Admin extras
        $totalUser = $isAdmin ? User::count() : null;
        $totalAdmin = $isAdmin ? User::where('role', 'admin')->count() : null;

        return response()->json([
            'total_prediksi'     => $totalPrediksi,
            'tanaman_terbanyak'  => $tanamanTerbanyak ? $tanamanTerbanyak->hasil_rf : null,
            'distribusi_cluster' => $distribusiCluster,
            'tren_prediksi'      => $trenPrediksi,
            'total_user'         => $totalUser,
            'total_admin'        => $totalAdmin,
        ]);
    }
}
