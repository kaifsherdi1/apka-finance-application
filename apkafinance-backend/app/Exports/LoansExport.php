<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;

class LoansExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize
{
    protected Collection $loans;

    public function __construct(Collection $loans)
    {
        $this->loans = $loans;
    }

    public function collection(): Collection
    {
        return $this->loans;
    }

    public function headings(): array
    {
        return [
            'ID',
            'Borrower Name',
            'Loan Type',
            'Principal (₹)',
            'Interest Rate (%)',
            'Tenure (Months)',
            'Monthly EMI (₹)',
            'Total Payable (₹)',
            'Amount Paid (₹)',
            'Outstanding Balance (₹)',
            'Status',
            'Disbursement Date'
        ];
    }

    public function map($loan): array
    {
        return [
            $loan->id,
            $loan->user->name ?? 'N/A',
            $loan->loan_type,
            $loan->principal,
            $loan->interest_rate,
            $loan->tenure_months,
            $loan->monthly_emi,
            $loan->total_payable,
            $loan->amount_paid,
            $loan->outstanding_balance,
            $loan->status,
            $loan->disbursed_at ? $loan->disbursed_at->format('Y-m-d') : 'N/A'
        ];
    }
}
