<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Loan Repayment Statement — ApkaFinance</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #333;
            font-size: 11px;
            margin: 0;
            padding: 0;
        }
        .header {
            margin-bottom: 25px;
            border-bottom: 2px solid #0A0A0F;
            padding-bottom: 12px;
        }
        .logo {
            font-size: 20px;
            font-weight: bold;
            color: #0A0A0F;
            margin: 0;
        }
        .statement-title {
            float: right;
            font-size: 14px;
            font-weight: bold;
            color: #666;
            margin-top: 5px;
        }
        .clearfix {
            clear: both;
        }
        .details-grid {
            width: 100%;
            margin-bottom: 20px;
        }
        .details-grid td {
            border: none;
            padding: 4px 0;
            vertical-align: top;
        }
        .summary-box {
            background-color: #F8F8FB;
            border: 1px solid #E4E4E9;
            border-radius: 4px;
            padding: 12px;
            margin-bottom: 20px;
            width: 100%;
        }
        .summary-box table {
            width: 100%;
            border-collapse: collapse;
        }
        .summary-box td {
            border: none;
            padding: 4px 10px;
        }
        .summary-label {
            color: #666;
            font-weight: bold;
        }
        .summary-value {
            font-size: 12px;
            font-weight: bold;
            color: #0A0A0F;
            text-align: right;
        }
        table.installments {
            width: 100%;
            border-collapse: collapse;
        }
        table.installments th, table.installments td {
            border: 1px solid #E4E4E9;
            padding: 6px 8px;
            text-align: left;
        }
        table.installments th {
            background-color: #0A0A0F;
            color: #C8F000;
            font-size: 9px;
            text-transform: uppercase;
        }
        table.installments tr:nth-child(even) {
            background-color: #FDFDFD;
        }
        .badge {
            padding: 2px 5px;
            border-radius: 3px;
            font-weight: bold;
            font-size: 9px;
        }
        .paid { background-color: #DEF7EC; color: #03543F; }
        .pending { background-color: #FEF3C7; color: #92400E; }
        .overdue { background-color: #FDE8E8; color: #9B1C1C; }
    </style>
</head>
<body>
    <div class="header">
        <span class="statement-title">LOAN STATEMENT</span>
        <h1 class="logo">ApkaFinance</h1>
        <div class="clearfix"></div>
    </div>

    <table class="details-grid">
        <tr>
            <td style="width: 50%;">
                <strong>Borrower Details:</strong><br>
                Name: {{ $user->name }}<br>
                Email: {{ $user->email }}<br>
                Phone: {{ $user->phone }}<br>
                Bank Acc: {{ $user->bank_account_number }}
            </td>
            <td style="width: 50%; text-align: right;">
                <strong>Loan Details:</strong><br>
                Loan Reference: LN-{{ str_pad($loan->id, 4, '0', STR_PAD_LEFT) }}<br>
                Loan Type: {{ $loan->loan_type }}<br>
                Status: <strong>{{ $loan->status }}</strong><br>
                Disbursed On: {{ $loan->disbursed_at ? $loan->disbursed_at->format('d-M-Y') : 'Pending Review' }}
            </td>
        </tr>
    </table>

    <div class="summary-box">
        <table>
            <tr>
                <td class="summary-label">Principal Amount</td>
                <td class="summary-value">₹{{ number_format($loan->principal, 2) }}</td>
                <td class="summary-label">Interest Rate</td>
                <td class="summary-value">{{ $loan->interest_rate }}%</td>
            </tr>
            <tr>
                <td class="summary-label">Tenure Duration</td>
                <td class="summary-value">{{ $loan->tenure_months }} Months</td>
                <td class="summary-label">Monthly EMI</td>
                <td class="summary-value">₹{{ number_format($loan->monthly_emi, 2) }}</td>
            </tr>
            <tr>
                <td class="summary-label">Total Amount Paid</td>
                <td class="summary-value" style="color: #03543F;">₹{{ number_format($loan->amount_paid, 2) }}</td>
                <td class="summary-label">Outstanding Balance</td>
                <td class="summary-value" style="color: #9B1C1C;">₹{{ number_format($loan->outstanding_balance, 2) }}</td>
            </tr>
        </table>
    </div>

    <h3>Amortization Schedule Breakdown</h3>
    <table class="installments">
        <thead>
            <tr>
                <th style="width: 8%;">Inst #</th>
                <th style="width: 18%;">Due Date</th>
                <th style="width: 18%;">EMI Amount</th>
                <th style="width: 18%;">Principal</th>
                <th style="width: 18%;">Interest</th>
                <th style="width: 20%;">Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($loan->emiSchedules as $inst)
                <tr>
                    <td>{{ $inst->installment_number }}</td>
                    <td>{{ $inst->due_date->format('d-M-Y') }}</td>
                    <td>₹{{ number_format($inst->emi_amount, 2) }}</td>
                    <td>₹{{ number_format($inst->principal_component, 2) }}</td>
                    <td>₹{{ number_format($inst->interest_component, 2) }}</td>
                    <td>
                        @if($inst->status === 'Paid')
                            <span class="badge paid">Paid</span>
                        @elseif($inst->status === 'Overdue')
                            <span class="badge overdue">Overdue (₹{{ number_format($inst->penalty, 2) }} late fee)</span>
                        @else
                            <span class="badge pending">Pending</span>
                        @endif
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
