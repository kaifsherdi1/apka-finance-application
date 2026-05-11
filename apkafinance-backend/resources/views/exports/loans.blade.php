<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>ApkaFinance — Loans Export</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            color: #333;
            font-size: 11px;
            margin: 0;
            padding: 0;
        }
        .header {
            margin-bottom: 20px;
            border-bottom: 2px solid #0A0A0F;
            padding-bottom: 10px;
        }
        .title {
            font-size: 18px;
            font-weight: bold;
            color: #0A0A0F;
            margin: 0;
        }
        .meta {
            font-size: 10px;
            color: #666;
            margin-top: 5px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
        }
        th, td {
            border: 1px solid #E4E4E9;
            padding: 6px 8px;
            text-align: left;
        }
        th {
            background-color: #0A0A0F;
            color: #C8F000;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 9px;
        }
        tr:nth-child(even) {
            background-color: #F8F8FB;
        }
        .badge {
            padding: 2px 6px;
            border-radius: 3px;
            font-weight: bold;
            font-size: 9px;
            display: inline-block;
        }
        .active-loan { background-color: #DEF7EC; color: #03543F; }
        .pending-loan { background-color: #FEF3C7; color: #92400E; }
        .rejected-loan { background-color: #FDE8E8; color: #9B1C1C; }
        .closed-loan { background-color: #E5E7EB; color: #374151; }
        .defaulted-loan { background-color: #FDF2F2; color: #9B1C1C; border: 1px solid #F87171; }
    </style>
</head>
<body>
    <div class="header">
        <h1 class="title">ApkaFinance — Active Loan Portfolio</h1>
        <div class="meta">Exported on: {{ now()->format('d-M-Y H:i A') }} | Total Records: {{ $loans->count() }}</div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 5%;">ID</th>
                <th style="width: 15%;">Borrower</th>
                <th style="width: 10%;">Loan Type</th>
                <th style="width: 12%;">Principal</th>
                <th style="width: 8%;">Rate (%)</th>
                <th style="width: 8%;">Tenure</th>
                <th style="width: 12%;">Monthly EMI</th>
                <th style="width: 12%;">Outstanding</th>
                <th style="width: 8%;">Paid</th>
                <th style="width: 10%;">Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($loans as $loan)
                <tr>
                    <td>{{ $loan->id }}</td>
                    <td><strong>{{ $loan->user->name ?? 'N/A' }}</strong></td>
                    <td>{{ $loan->loan_type }}</td>
                    <td>₹{{ number_format($loan->principal, 2) }}</td>
                    <td>{{ $loan->interest_rate }}%</td>
                    <td>{{ $loan->tenure_months }} mos</td>
                    <td>₹{{ number_format($loan->monthly_emi, 2) }}</td>
                    <td>₹{{ number_format($loan->outstanding_balance, 2) }}</td>
                    <td>₹{{ number_format($loan->amount_paid, 2) }}</td>
                    <td>
                        @if($loan->status === 'Active')
                            <span class="badge active-loan">Active</span>
                        @elseif($loan->status === 'Pending')
                            <span class="badge pending-loan">Pending</span>
                        @elseif($loan->status === 'Closed')
                            <span class="badge closed-loan">Closed</span>
                        @elseif($loan->status === 'Defaulted')
                            <span class="badge defaulted-loan">Defaulted</span>
                        @else
                            <span class="badge rejected-loan">{{ $loan->status }}</span>
                        @endif
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
