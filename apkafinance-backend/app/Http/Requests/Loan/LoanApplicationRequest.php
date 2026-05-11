<?php

namespace App\Http\Requests\Loan;

use Illuminate\Foundation\Http\FormRequest;

class LoanApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'loan_type' => ['required', 'in:Personal,Home,Car,Education,Business'],
            'principal' => ['required', 'numeric', 'min:1000', 'max:100000000'],
            'interest_rate' => ['required', 'numeric', 'min:1', 'max:35'],
            'tenure_months' => ['required', 'integer', 'min:3', 'max:240'],
        ];
    }
}
