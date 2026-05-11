import React, { useEffect, useState } from 'react';
import transactionApi from '../../api/transactionApi';
import DataTable, { type Column } from '../../components/ui/DataTable';
import { FileClock } from 'lucide-react';
import toast from 'react-hot-toast';

const Transactions: React.FC = () => {
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Search Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const fetchTxs = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        type: typeFilter,
        category: categoryFilter,
        search,
      };
      const response = await transactionApi.getTransactions(params);
      if (response.success) {
        setTxs(response.data);
        setCurrentPage(response.meta.current_page);
        setLastPage(response.meta.last_page);
      }
    } catch (err) {
      toast.error('Failed to load transaction audit ledger.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTxs();
  }, [currentPage, search, typeFilter, categoryFilter]);

  const columns: Column[] = [
    { header: 'ID', accessor: 'id', sortable: true },
    { 
      header: 'Reference #', 
      accessor: 'reference_number', 
      render: (row) => <span className="font-mono text-xs text-slate-400">{row.reference_number}</span> 
    },
    { 
      header: 'Account Holder', 
      accessor: 'name', 
      render: (row) => (
        <div className="text-left">
          <div className="font-semibold text-slate-200">{row.user?.name || 'Guest User'}</div>
          <div className="text-[10px] text-slate-500 font-mono">Acc: {row.account?.account_number}</div>
        </div>
      )
    },
    { 
      header: 'Ledger Category', 
      accessor: 'category', 
      render: (row) => (
        <span className="px-2 py-0.5 rounded bg-background border border-border/80 font-mono text-[10px] capitalize text-slate-300">
          {row.category}
        </span>
      )
    },
    { 
      header: 'Tx Type', 
      accessor: 'type', 
      render: (row) => {
        const isCredit = row.type === 'Credit' || row.type === 'EMI';
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
            isCredit ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' : 'bg-slate-500/10 text-slate-300 border border-border/60'
          }`}>
            {row.type}
          </span>
        );
      }
    },
    { 
      header: 'Total Sum', 
      accessor: 'amount', 
      render: (row) => {
        const isCredit = row.type === 'Credit' || row.type === 'EMI';
        return (
          <span className={`font-mono font-bold ${isCredit ? 'text-brand' : 'text-slate-100'}`}>
            {isCredit ? '+' : '-'}₹{parseFloat(row.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        );
      }
    },
    { 
      header: 'Description / Remarks', 
      accessor: 'description', 
      render: (row) => <span className="text-xs text-slate-400 block max-w-xs truncate">{row.description}</span> 
    },
    { 
      header: 'Executed At', 
      accessor: 'created_at', 
      render: (row) => <span className="font-mono text-xs text-slate-500">{row.created_at}</span> 
    },
    { 
      header: 'Audit Status', 
      accessor: 'status', 
      render: (row) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
          row.status === 'Success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
        }`}>
          {row.status}
        </span>
      )
    },
  ];

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Audit Ledger</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Double-Entry Transaction Journal & Auditing Logs
        </p>
      </div>

      {/* Grid Filters */}
      <div className="grid md:grid-cols-4 gap-4 glass-panel p-4 bg-background-card/50 border-border/80">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none"
        >
          <option value="">All Directives</option>
          <option value="Credit">Credit Entries</option>
          <option value="Debit">Debit Entries</option>
          <option value="EMI">EMI Collections</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none"
        >
          <option value="">All Classes</option>
          <option value="Deposit">Deposit Cash</option>
          <option value="Withdrawal">Withdraw Cash</option>
          <option value="Transfer">Account Transfers</option>
          <option value="Salary">Salary Inputs</option>
          <option value="EMI Repayment">EMI Repayments</option>
        </select>
      </div>

      {/* Grid Table */}
      <DataTable
        columns={columns}
        data={txs}
        loading={loading}
        searchPlaceholder="Filter records by reference or borrower name..."
        onSearchChange={(val) => setSearch(val)}
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={(p) => setCurrentPage(p)}
      />

    </div>
  );
};

export default Transactions;
