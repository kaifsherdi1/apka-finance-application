<?php

namespace App\Services;

use App\Exports\UsersExport;
use App\Exports\LoansExport;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ExportService
{
    /**
     * Export a collection of users to PDF (landscape A4 format).
     */
    public function exportUsersPDF(Collection $users)
    {
        $pdf = Pdf::loadView('exports.users', compact('users'))
                  ->setPaper('a4', 'landscape');
                  
        return $pdf->download('apkafinance-users-' . now()->format('Ymd') . '.pdf');
    }

    /**
     * Export a collection of users to Excel format.
     */
    public function exportUsersExcel(Collection $users): BinaryFileResponse
    {
        return Excel::download(new UsersExport($users), 'users-' . now()->format('Ymd') . '.xlsx');
    }

    /**
     * Export a collection of loans to PDF (landscape A4 format).
     */
    public function exportLoansPDF(Collection $loans)
    {
        $pdf = Pdf::loadView('exports.loans', compact('loans'))
                  ->setPaper('a4', 'landscape');
                  
        return $pdf->download('apkafinance-loans-' . now()->format('Ymd') . '.pdf');
    }

    /**
     * Export a collection of loans to Excel format.
     */
    public function exportLoansExcel(Collection $loans): BinaryFileResponse
    {
        return Excel::download(new LoansExport($loans), 'loans-' . now()->format('Ymd') . '.xlsx');
    }
}
