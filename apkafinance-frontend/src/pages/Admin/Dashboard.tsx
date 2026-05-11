import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import CreditScoreGauge from '../../components/ui/CreditScoreGauge';
import { 
  Users, 
  FileCheck, 
  Coins, 
  DollarSign, 
  AlertTriangle, 
  Activity, 
  TrendingUp, 
  Sparkles,
  Calendar,
  ArrowUpRight,
  RefreshCw
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async (forceRefresh = false) => {
    setLoading(true);
    try {
      if (forceRefresh) {
        await axiosInstance.post('/admin/dashboard/clear-cache');
      }
      const response = await axiosInstance.get('/admin/dashboard/stats');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      toast.error('Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !stats) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-8 h-8 text-brand animate-spin" />
        <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">Compiling Portfolio Data...</p>
      </div>
    );
  }

  const kpis = stats?.kpis || {};
  const charts = stats?.charts || {};
  const lists = stats?.lists || {};

  // Custom Chart Gradients
  const COLORS = ['#C8F000', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6 text-left">
      
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight font-sans text-slate-100">
            ApkaFinance Console
          </h1>
          <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
            System Administrator Operations & Analytics
          </p>
        </div>
        
        <button
          onClick={() => fetchStats(true)}
          disabled={loading}
          className="flex items-center px-4 py-2 text-xs font-bold bg-background-card hover:bg-background-hover text-brand border border-border/80 rounded-xl transition-all font-sans"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Force Sync Cache
        </button>
      </div>

      {/* KPI Tiles Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        
        {/* KPI 1 */}
        <div className="glass-panel p-4 bg-background-card/50 border-border/80 space-y-3">
          <div className="flex justify-between items-start">
            <span className="text-xs font-mono text-slate-400 uppercase">Total Users</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/10">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold font-mono text-slate-100">{kpis.total_users || 0}</h3>
            <p className="text-[10px] text-blue-400 font-medium mt-1 font-sans">Active retail accounts</p>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-panel p-4 bg-background-card/50 border-border/80 space-y-3">
          <div className="flex justify-between items-start">
            <span className="text-xs font-mono text-slate-400 uppercase">Active Loans</span>
            <div className="p-2 rounded-lg bg-brand/10 text-brand border border-brand/10">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold font-mono text-slate-100">{kpis.active_loans || 0}</h3>
            <p className="text-[10px] text-brand font-medium mt-1 font-sans">Earning active interest</p>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-panel p-4 bg-background-card/50 border-border/80 space-y-3 col-span-2 md:col-span-1 lg:col-span-2">
          <div className="flex justify-between items-start">
            <span className="text-xs font-mono text-slate-400 uppercase">Total Disbursed</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold font-mono text-slate-100">
              ₹{(kpis.total_disbursed || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </h3>
            <p className="text-[10px] text-emerald-400 font-medium mt-1 font-sans">Disbursed cash asset pool</p>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="glass-panel p-4 bg-background-card/50 border-border/80 space-y-3">
          <div className="flex justify-between items-start">
            <span className="text-xs font-mono text-slate-400 uppercase">EMI Collected</span>
            <div className="p-2 rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/10">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold font-mono text-slate-100">
              ₹{(kpis.emi_collected_today || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </h3>
            <p className="text-[10px] text-violet-400 font-medium mt-1 font-sans">Collected auto-debits today</p>
          </div>
        </div>

        {/* KPI 5 */}
        <div className="glass-panel p-4 bg-background-card/50 border-border/80 space-y-3">
          <div className="flex justify-between items-start">
            <span className="text-xs font-mono text-slate-400 uppercase">Overdue Cases</span>
            <div className="p-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/10">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold font-mono text-slate-100">{kpis.overdue_loans_count || 0}</h3>
            <p className="text-[10px] text-red-400 font-medium mt-1 font-sans">Active defaults triggered</p>
          </div>
        </div>

      </div>

      {/* AI Insights & Wisdom Dashboard Warnings */}
      {stats?.ai_insights && stats.ai_insights.length > 0 && (
        <div className="glass-panel p-5 bg-gradient-to-r from-background-card to-background border-brand/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full filter blur-2xl" />
          
          <div className="flex items-center space-x-2.5 mb-3">
            <Sparkles className="w-5 h-5 text-brand drop-shadow-[0_0_5px_rgba(200,240,0,0.5)]" />
            <h4 className="text-sm font-bold font-mono uppercase text-slate-200">WI AI Insights Engines</h4>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {stats.ai_insights.map((insight: any, idx: number) => (
              <div key={idx} className="p-3.5 rounded-lg border border-border/60 bg-background/30 space-y-1">
                <div className="flex items-center space-x-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${insight.type === 'Danger' ? 'bg-red-500 animate-ping' : insight.type === 'Success' ? 'bg-brand' : 'bg-blue-400'}`} />
                  <span className="text-[11px] font-bold font-mono text-slate-300 uppercase">{insight.title}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">{insight.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid md:grid-cols-12 gap-6">
        
        {/* Trend Area chart */}
        <div className="md:col-span-8 glass-panel p-6 bg-background-card/50 border-border/60">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4.5 h-4.5 text-brand" />
              <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Disbursement vs Repayment Trend</h4>
            </div>
            <span className="text-[10px] font-mono text-slate-500">LAST 12 MONTHLY RUNS</span>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.months_trend || []}>
                <defs>
                  <linearGradient id="colorDisbursed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C8F000" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#C8F000" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRepaid" x1="0" y1="0" x2="0" y2="1">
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
                <Area type="monotone" dataKey="Disbursed" stroke="#C8F000" strokeWidth={2} fillOpacity={1} fill="url(#colorDisbursed)" name="Disbursed Principal" />
                <Area type="monotone" dataKey="Repaid" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorRepaid)" name="Repayments Collected" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Credit score group bands */}
        <div className="md:col-span-4 glass-panel p-6 bg-background-card/50 border-border/60 flex flex-col justify-between">
          <div className="flex items-center space-x-2 mb-6">
            <Activity className="w-4.5 h-4.5 text-brand" />
            <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Credit Rating Spread</h4>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.credit_score_bands || []}>
                <CartesianGrid stroke="#1E1E2F" vertical={false} />
                <XAxis dataKey="name" stroke="#64748B" fontSize={9} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={9} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#12121A', borderColor: '#1E1E2F', borderRadius: '8px' }}
                />
                <Bar dataKey="value" fill="#C8F000" radius={[4, 4, 0, 0]}>
                  {(charts.credit_score_bands || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[10px] text-slate-500 font-sans leading-relaxed text-center mt-3">
            Dynamic distribution mapping active database accounts by risk class.
          </p>
        </div>

      </div>

      {/* Lists & Warnings Grid */}
      <div className="grid md:grid-cols-12 gap-6">
        
        {/* Overdue defaults warning lists */}
        <div className="md:col-span-6 glass-panel p-6 bg-background-card/50 border-border/60">
          <div className="flex items-center space-x-2 mb-4">
            <AlertTriangle className="w-4.5 h-4.5 text-red-400" />
            <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Immediate Action: Overdue Accounts</h4>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-300">
              <thead className="bg-background-input/60 border-b border-border/50 text-[10px] font-mono text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Borrower</th>
                  <th className="px-4 py-3">Loan</th>
                  <th className="px-4 py-3">Overdue Sum</th>
                  <th className="px-4 py-3">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {lists.overdue_users && lists.overdue_users.length > 0 ? (
                  lists.overdue_users.map((item: any, idx: number) => (
                    <tr key={idx} className="border-b border-border/30 hover:bg-background-hover/30">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-200">{item.user_name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{item.user_email}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded bg-background border border-border/60 text-[10px] font-mono text-slate-300 font-bold uppercase">{item.loan_type}</span>
                      </td>
                      <td className="px-4 py-3.5 font-bold font-mono text-red-400">
                        ₹{(item.emi_amount + item.penalty).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-500">{item.due_date}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                      Flawless! No overdue collections pending.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Ledger journal */}
        <div className="md:col-span-6 glass-panel p-6 bg-background-card/50 border-border/60">
          <div className="flex items-center space-x-2 mb-4">
            <Activity className="w-4.5 h-4.5 text-brand" />
            <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">System Transactions Log</h4>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-300 font-sans">
              <thead className="bg-background-input/60 border-b border-border/50 text-[10px] font-mono text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Tx Ref</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {lists.recent_transactions && lists.recent_transactions.map((t: any) => (
                  <tr key={t.id} className="border-b border-border/30 hover:bg-background-hover/30">
                    <td className="px-4 py-3.5 font-mono text-[10px] text-slate-500">{t.reference}</td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-200">{t.name}</div>
                      <div className="text-[9px] text-slate-500 font-mono">{t.date}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-background border border-border/40 font-mono text-slate-300 capitalize">{t.category}</span>
                    </td>
                    <td className={`px-4 py-3.5 font-bold font-mono ${t.type === 'Credit' || t.type === 'EMI' ? 'text-brand' : 'text-slate-200'}`}>
                      {t.type === 'Credit' || t.type === 'EMI' ? '+' : '-'}₹{t.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
