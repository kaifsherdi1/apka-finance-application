<?php

namespace App\Http\Requests\User;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $userId = $this->route('user'); // Retrieves user ID from route binding /admin/users/{user}

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', "unique:users,email,{$userId}"],
            'phone' => ['required', 'string', "unique:users,phone,{$userId}"],
            'password' => ['nullable', 'string', 'min:6'], // Nullable to keep password unchanged
            'role' => ['required', 'in:admin,manager,accountant,user'],
            'date_of_birth' => ['required', 'date'],
            'gender' => ['required', 'string'],
            'aadhaar_number' => ['required', 'string', 'digits:12'],
            'pan_number' => ['required', 'string', 'regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i'],
            
            // Banking Info
            'bank_name' => ['required', 'string'],
            'bank_account_number' => ['required', 'string', "unique:users,bank_account_number,{$userId}"],
            'ifsc_code' => ['required', 'string', 'regex:/^[A-Z]{4}0[A-Z0-9]{6}$/i'],
            'account_type' => ['required', 'string'],
            
            // Finance and Employment
            'salary' => ['required', 'numeric', 'min:0'],
            'occupation' => ['required', 'string'],
            'company_name' => ['nullable', 'string'],
            'transaction_limit' => ['required', 'numeric', 'min:0'],
            'kyc_status' => ['required', 'in:Pending,Verified,Rejected'],
            
            // Address
            'address_line_1' => ['required', 'string'],
            'address_line_2' => ['nullable', 'string'],
            'city' => ['required', 'string'],
            'state' => ['required', 'string'],
            'country' => ['required', 'string'],
            'postal_code' => ['required', 'string'],
        ];
    }
}
