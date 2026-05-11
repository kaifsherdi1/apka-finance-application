<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'phone' => ['required', 'string', 'unique:users,phone'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
            'date_of_birth' => ['required', 'date'],
            'gender' => ['required', 'string'],
            
            // Sensitive fields (Aadhaar, PAN uniqueness is handled decrypt-safely in controller)
            'aadhaar_number' => ['required', 'string', 'digits:12'],
            'pan_number' => ['required', 'string', 'regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i'],
            
            // Banking information
            'bank_name' => ['required', 'string'],
            'bank_account_number' => ['required', 'string', 'unique:users,bank_account_number'],
            'ifsc_code' => ['required', 'string', 'regex:/^[A-Z]{4}0[A-Z0-9]{6}$/i'],
            'account_type' => ['required', 'string'],
            
            // Employment and address
            'salary' => ['required', 'numeric', 'min:0'],
            'occupation' => ['required', 'string'],
            'company_name' => ['nullable', 'string'],
            'address_line_1' => ['required', 'string'],
            'address_line_2' => ['nullable', 'string'],
            'city' => ['required', 'string'],
            'state' => ['required', 'string'],
            'country' => ['required', 'string'],
            'postal_code' => ['required', 'string'],
        ];
    }
}
