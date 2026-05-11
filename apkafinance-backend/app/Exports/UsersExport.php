<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;

class UsersExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize
{
    protected Collection $users;

    public function __construct(Collection $users)
    {
        $this->users = $users;
    }

    public function collection(): Collection
    {
        return $this->users;
    }

    public function headings(): array
    {
        return [
            'ID',
            'Full Name',
            'Email',
            'Phone',
            'Role',
            'Gender',
            'PAN Number',
            'Aadhaar Number',
            'Bank Account',
            'IFSC Code',
            'Salary (₹)',
            'Credit Score',
            'City',
            'State',
            'KYC Status',
            'Joined Date'
        ];
    }

    /**
     * Map each user row to the excel format.
     */
    public function map($user): array
    {
        return [
            $user->id,
            $user->name,
            $user->email,
            $user->phone,
            ucfirst($user->role),
            $user->gender ?? 'N/A',
            $user->pan_number ?? 'N/A',
            $user->aadhaar_number ?? 'N/A',
            $user->bank_account_number ?? 'N/A',
            $user->ifsc_code ?? 'N/A',
            $user->salary,
            $user->credit_score,
            $user->city ?? 'N/A',
            $user->state ?? 'N/A',
            $user->kyc_status,
            $user->created_at->format('Y-m-d H:i')
        ];
    }
}
