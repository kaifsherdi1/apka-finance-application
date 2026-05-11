import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import CreditScoreGauge from '../../components/ui/CreditScoreGauge';
import { 
  Building, 
  Wallet, 
  Calendar, 
  TrendingUp, 
  PieChart as PieIcon, 
  Coins,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axiosInstance.get('/user/dashboard/stats');
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (err) {
        toast.error('Failed to load user analytics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
        <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Syncing Client Portal...</span>
      </div>
    );
  }

  const kpis = stats?.kpis || {};
  const credit = stats?.credit_rating || {};
  const charts = stats?.charts || {};

  const COLORS = ['#C8F000', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Welcome Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100">Portal Overview</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Personal Checking Accounts, Credit evaluation, & Debt statements
        </p>
      </div>

      {/* Account KPI Strip */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Available Bank Balance */}
        <div className="glass-panel p-6 bg-background-card/50 border-border/80 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Available Balance</span>
            <h3 className="text-3xl font-extrabold font-mono text-brand drop-shadow-[0_0_10px_rgba(200,240,0,0.2)]">
              ₹{(kpis.bank_balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-slate-500 font-semibold font-mono block">Checking Account: {kpis.bank_account_number}</span>
          </div>
          <div className="p-3 rounded-xl bg-brand/10 text-brand">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* Outstanding debt */}
        <div className="glass-panel p-6 bg-background-card/50 border-border/80 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Total Outstanding Debt</span>
            <h3 className="text-3xl font-extrabold font-mono text-slate-100">
              ₹{(kpis.outstanding_debt || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-slate-500 font-semibold font-mono block">Across {kpis.active_loans_count || 0} active loans</span>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
            <Coins className="w-6 h-6" />
          </div>
        </div>

        {/* Upcoming EMI dues */}
        <div className="glass-panel p-6 bg-background-card/50 border-border/80 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Upcoming installment</span>
            {kpis.next_emi_amount > 0 ? (
              <>
                <h3 className={`text-3xl font-extrabold font-mono ${kpis.next_emi_status === 'Overdue' ? 'text-red-400 animate-pulse' : 'text-slate-100'}`}>
                  ₹{kpis.next_emi_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </h3>
                <span className="text-[10px] text-slate-500 font-semibold font-mono block">DUE DATE: {kpis.next_emi_due_date} ({kpis.next_emi_status})</span>
              </>
            ) : (
              <>
                <h3 className="text-3xl font-extrabold font-mono text-slate-400">₹0.00</h3>
                <span className="text-[10px] text-slate-500 font-semibold font-mono block">No installments currently due</span>
              </>
            )}
          </div>
          <div className="p-3 rounded-xl bg-slate-500/10 text-slate-300">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Gauge and Charts section */}
      <div className="grid md:grid-cols-12 gap-6 items-stretch">
        
        {/* Radial credit score gauge circular panel */}
        <div className="md:col-span-4">
          <CreditScoreGauge 
            score={credit.score || 300} 
            grade={credit.grade || 'Poor'}
          />
        </div>

        {/* Recharts Cashflow Credits vs Debits Area chart */}
        <div className="md:col-span-8 glass-panel p-6 bg-background-card/50 border-border/60">
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="w-4.5 h-4.5 text-brand" />
            <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Cash Flow (Credits vs Expenses)</h4>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.cashflow_trend || []}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C8F000" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#C8F000" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1E1E2F" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" stroke="#64748B" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#12121A', borderColor: '#1E1E2F', borderRadius: '12px' }}
                  labelStyle={{ color: '#94A3B8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="Income" stroke="#C8F000" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" name="Inbound Credits" />
                <Area type="monotone" dataKey="Expenses" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" name="Outbound Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Historical credit timeline + expenses breakdown */}
      <div className="grid md:grid-cols-12 gap-6">
        
        {/* Credit rating historical timeline line chart */}
        <div className="md:col-span-6 glass-panel p-6 bg-background-card/50 border-border/60">
          <div className="flex items-center space-x-2 mb-6">
            <Activity className="w-4.5 h-4.5 text-brand" />
            <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Credit Rating Timeline</h4>
          </div>

          <div className="h-52">
            {charts.credit_timeline && charts.credit_timeline.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.credit_timeline}>
                  <CartesianGrid stroke="#1E1E2F" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={9} tickLine={false} />
                  <YAxis domain={[300, 850]} stroke="#64748B" fontSize={9} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#12121A', borderColor: '#1E1E2F' }} />
                  <Line type="monotone" dataKey="Score" stroke="#C8F000" strokeWidth={2.5} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Evaluation history timeline in progress.
              </div>
            )}
          </div>
        </div>

        {/* Expenses pie breakdown */}
        <div className="md:col-span-6 glass-panel p-6 bg-background-card/50 border-border/60">
          <div className="flex items-center space-x-2 mb-6">
            <PieIcon className="w-4.5 h-4.5 text-brand" />
            <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Category Expenses Breakdown</h4>
          </div>

          <div className="h-52 flex items-center justify-between gap-4">
            {charts.expense_breakdown && charts.expense_breakdown.length > 0 ? (
              <>
                <div className="h-full w-1/2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.expense_breakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {charts.expense_breakdown.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 text-left flex-1 max-h-44 overflow-y-auto pr-1">
                  {charts.expense_breakdown.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-xs border-b border-border/40 pb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                        <span className="text-slate-300 font-sans truncate max-w-[120px]">{item.name}</span>
                      </div>
                      <span className="font-mono font-bold text-slate-200">₹{item.value.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="w-full text-center text-xs text-slate-500">
                No outbound expenses mapped yet.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
