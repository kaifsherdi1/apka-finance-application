<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\KYCDocument;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class ProfileController extends Controller
{
    use ApiResponse;

    /**
     * Update user profile fields.
     */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', "unique:users,phone,{$user->id}"],
            'occupation' => ['nullable', 'string'],
            'company_name' => ['nullable', 'string'],
            'address_line_1' => ['nullable', 'string'],
            'address_line_2' => ['nullable', 'string'],
            'city' => ['nullable', 'string'],
            'state' => ['nullable', 'string'],
            'country' => ['nullable', 'string'],
            'postal_code' => ['nullable', 'string'],
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation error', 422, $validator->errors());
        }

        $user->update($request->only([
            'name', 'phone', 'occupation', 'company_name',
            'address_line_1', 'address_line_2', 'city', 'state', 'country', 'postal_code'
        ]));

        return $this->successResponse($user->load('account'), 'Profile updated successfully.');
    }

    /**
     * Handle KYC Document Uploads.
     */
    public function uploadKYC(Request $request): JsonResponse
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'document_type' => ['required', 'in:Aadhaar,PAN,Passport,Driving License'],
            'document_number' => ['required', 'string', 'max:50'],
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'], // Max 5MB
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation error', 422, $validator->errors());
        }

        try {
            if ($request->hasFile('file')) {
                $file = $request->file('file');
                $filename = $user->id . '_' . time() . '_' . $file->getClientOriginalName();
                $path = $file->storeAs('kyc_documents', $filename, 'public');

                // Create a KYC document entry
                $kycDoc = KYCDocument::create([
                    'user_id' => $user->id,
                    'document_type' => $request->document_type,
                    'document_number' => $request->document_number,
                    'file_path' => '/storage/' . $path,
                    'status' => 'Pending',
                ]);

                // Update User KYC status to Pending
                $user->update(['kyc_status' => 'Pending']);

                return $this->successResponse($kycDoc, 'KYC document uploaded successfully. Verification is pending review.');
            }

            return $this->errorResponse('No file uploaded.');

        } catch (\Throwable $e) {
            return $this->errorResponse('File upload failed: ' . $e->getMessage());
        }
    }
}
