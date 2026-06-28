<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClusterInfo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ClusterInfoController extends Controller
{
    /**
     * Get all cluster definitions.
     */
    public function index()
    {
        return response()->json(ClusterInfo::all());
    }

    /**
     * Update a cluster definition (admin only).
     */
    public function update(Request $request, $id)
    {
        $cluster = ClusterInfo::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'nama_cluster'  => 'sometimes|required|string|max:255',
            'karakteristik' => 'sometimes|required|string',
            'tanaman_cocok' => 'sometimes|required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal.',
                'errors'  => $validator->errors()
            ], 422);
        }

        $cluster->update($request->only(['nama_cluster', 'karakteristik', 'tanaman_cocok']));

        return response()->json([
            'success' => true,
            'message' => 'Cluster berhasil diperbarui.',
            'data'    => $cluster->fresh()
        ]);
    }
}
