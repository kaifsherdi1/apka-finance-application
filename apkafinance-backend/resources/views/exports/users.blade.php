<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>ApkaFinance — Users Export</title>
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
        .verified { background-color: #DEF7EC; color: #03543F; }
        .pending { background-color: #FEF3C7; color: #92400E; }
        .rejected { background-color: #FDE8E8; color: #9B1C1C; }
    </style>
</head>
<body>
    <div class="header">
        <h1 class="title">ApkaFinance — Registered Users Directory</h1>
        <div class="meta">Exported on: {{ now()->format('d-M-Y H:i A') }} | Total Records: {{ $users->count() }}</div>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width: 4%;">ID</th>
                <th style="width: 15%;">Full Name</th>
                <th style="width: 18%;">Email</th>
                <th style="width: 11%;">Phone</th>
                <th style="width: 8%;">Role</th>
                <th style="width: 12%;">PAN</th>
                <th style="width: 12%;">Bank Account</th>
                <th style="width: 10%;">Salary</th>
                <th style="width: 6%;">Credit</th>
                <th style="width: 10%;">KYC Status</th>
            </tr>
        </thead>
        <tbody>
            @foreach($users as $user)
                <tr>
                    <td>{{ $user->id }}</td>
                    <td><strong>{{ $user->name }}</strong></td>
                    <td>{{ $user->email }}</td>
                    <td>{{ $user->phone }}</td>
                    <td>{{ ucfirst($user->role) }}</td>
                    <td>{{ $user->pan_number ?? 'N/A' }}</td>
                    <td>{{ $user->bank_account_number ?? 'N/A' }}</td>
                    <td>₹{{ number_format($user->salary, 2) }}</td>
                    <td><span style="font-weight: bold;">{{ $user->credit_score }}</span></td>
                    <td>
                        @if($user->kyc_status === 'Verified')
                            <span class="badge verified">Verified</span>
                        @elseif($user->kyc_status === 'Pending')
                            <span class="badge pending">Pending</span>
                        @else
                            <span class="badge rejected">Rejected</span>
                        @endif
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
