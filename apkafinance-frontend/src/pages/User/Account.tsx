import React, { useEffect, useState } from 'react';
import accountApi from '../../api/accountApi';
import transactionApi from '../../api/transactionApi';
import DataTable, { type Column } from '../../components/ui/DataTable';
import { Building2, Wallet, RefreshCw, Send, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const Account: React.FC = () => {
  const [account, setAccount] = useState<any>(null);
  const [txs, setTxs] = useState<any[]>([]);
  const [loadingAccount, setLoadingAccount] = useState(true);
  const [loadingTxs, setLoadingTxs] = useState(true);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [search, setSearch] = useState('');

  const fetchAccount = async () => {
    setLoadingAccount(true);
    try {
      const res = await accountApi.getAccountDetails();
      if (res.success) {
        setAccount(res.data);
      }
    } catch (err) {
      toast.error('Failed to load banking details.');
    } finally {
      setLoadingAccount(false);
    }
  };

  const fetchTransactions = async () => {
    setLoadingTxs(true);
    try {
      const res = await transactionApi.getUserTransactions({ page: currentPage });
      if (res.success) {
        setTxs(res.data);
        setCurrentPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
      }
    } catch (err) {
      toast.error('Failed to load transaction ledger.');
    } finally {
      setLoadingTxs(false);
    }
  };

  useEffect(() => {
    fetchAccount();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [currentPage]);

  const columns: Column[] = [
    { header: 'Reference', accessor: 'reference_number', render: (row) => <span className="font-mono text-xs text-slate-500">{row.reference_number}</span> },
    { header: 'Date', accessor: 'created_at', render: (row) => <span className="font-mono text-xs">{row.created_at}</span> },
    { header: 'Category', accessor: 'category', render: (row) => <span className="px-2 py-0.5 rounded bg-background border border-border/80 font-mono text-[10px] capitalize text-slate-300">{row.category}</span> },
    { 
      header: 'Tx Type', 
      accessor: 'type', 
      render: (row) => {
        const isCredit = row.type === 'Credit' || row.type === 'EMI';
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-[10px] font-bold ${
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
    { header: 'Description', accessor: 'description', render: (row) => <span className="text-xs text-slate-400 max-w-xs block truncate">{row.description}</span> },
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

  if (loadingAccount) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 text-brand animate-spin" />
        <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">Syncing Ledger Account...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Checking Balance</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Review Active checking Balance & Transaction Ledger Journal
        </p>
      </div>

      {/* Account Details Box */}
      {account && (
        <div className="grid md:grid-cols-12 gap-6 items-stretch">
          
          {/* Balance card */}
          <div className="md:col-span-4 glass-panel p-6 bg-gradient-to-r from-background-card to-background border-brand/20 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full filter blur-2xl" />
            
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block">Available Cash</span>
                <h2 className="text-3xl font-extrabold font-mono text-brand drop-shadow-[0_0_10px_rgba(200,240,0,0.25)] mt-1.5">
                  ₹{parseFloat(account.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </h2>
              </div>
              <div className="p-2.5 rounded-xl bg-brand/10 text-brand">
                <Wallet className="w-5 h-5" />
              </div>
            </div>

            <div className="pt-6 text-xs text-slate-400 space-y-1.5 border-t border-border/50">
              <div className="flex justify-between">
                <span>Account Number:</span>
                <span className="font-mono font-bold text-slate-200">{account.account_number}</span>
              </div>
              <div className="flex justify-between">
                <span>Routing IFSC Code:</span>
                <span className="font-mono font-bold text-slate-200">{account.ifsc_code}</span>
              </div>
            </div>
          </div>

          {/* Details profile card */}
          <div className="md:col-span-8 glass-panel p-6 bg-background-card/50 border-border/80 flex flex-col justify-between">
            <div className="flex items-center space-x-2 mb-4">
              <Building2 className="w-5 h-5 text-brand" />
              <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Linked Clearing Banking Node</h4>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Partner Clearing Bank</span>
                <span className="text-xs font-bold text-slate-200">{account.bank_name}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Connected Profile Type</span>
                <span className="text-xs font-bold text-slate-200">{account.account_type} Account</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Liquidity Base</span>
                <span className="text-xs font-bold text-emerald-400">₹{parseFloat(account.initial_deposit).toLocaleString('en-IN')} Primary</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Gateway Status</span>
                <span className="inline-flex items-center text-xs font-bold text-brand">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand mr-1.5 animate-ping" />
                  Active Node
                </span>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 font-sans leading-relaxed pt-4 border-t border-border/40 mt-4">
              Your checking account balances represent mock assets hosted directly in the ApkaFinance sandbox double-entry ledger. All changes represent atomic transactions written inside database transaction blocks.
            </p>
          </div>

        </div>
      )}

      {/* Transaction History Journal list */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold font-mono text-slate-300 uppercase tracking-widest pl-1">Personal Journal Logs</h3>
        <DataTable
          columns={columns}
          data={txs}
          loading={loadingTxs}
          currentPage={currentPage}
          lastPage={lastPage}
          onPageChange={(p) => setCurrentPage(p)}
        />
      </div>

    </div>
  );
};

export default Account;
