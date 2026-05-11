import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Shield, Mail, Lock, Loader2, ArrowRight, Eye, EyeOff } from 'lucide-react';

const Login: React.FC = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    const success = await login({ email, password });
    if (success) {
      // Redirect based on role
      const savedRole = localStorage.getItem('AuthRole');
      if (savedRole === 'admin') navigate('/admin/dashboard');
      else if (savedRole === 'manager') navigate('/manager/dashboard');
      else if (savedRole === 'accountant') navigate('/accountant/dashboard');
      else navigate('/user/dashboard');
    }
  };

  // Demo Credentials helper trigger
  const fillCredentials = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-6 relative overflow-hidden font-sans">
      
      {/* Decorative blurred glow indicators */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand/5 rounded-full filter blur-[100px] animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full filter blur-[100px] animate-pulse-slow" />

      <div className="max-w-5xl w-full grid md:grid-cols-12 gap-8 items-center relative z-10">
        
        {/* Left Side: Branding / Value Prop */}
        <div className="md:col-span-5 space-y-6 text-left hidden md:block">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center shadow-brand">
              <Shield className="w-6 h-6 text-black" />
            </div>
            <span className="text-2xl font-extrabold tracking-wider font-mono">
              Apka<span className="text-brand">Finance</span>
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold text-slate-100 font-sans leading-tight">
              A Premium, Secure Banking & Debt Portal.
            </h1>
            <p className="text-sm text-slate-400">
              Analyze real-time credit metrics, manage commercial loan portfolios, generate ledger statement reports, and execute automatic auto-debits within our modern corporate ecosystem.
            </p>
          </div>

          {/* Quick Demo Credentials Panel */}
          <div className="glass-panel p-5 space-y-3 border-border/80 bg-background-card/50">
            <p className="text-xs font-bold text-brand uppercase tracking-widest font-mono">
              Demo Sandbox Logins
            </p>
            <p className="text-[11px] text-slate-400">Click any profile below to autofill and test its unique role capabilities:</p>
            
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => fillCredentials('admin@apkafinance.com', 'Admin@123')}
                className="p-2.5 rounded-lg border border-border bg-background/50 text-left hover:border-brand/40 hover:bg-background-hover transition-all"
              >
                <div className="text-xs font-bold text-slate-200">Administrator</div>
                <div className="text-[10px] text-slate-400 font-mono">Full Ledger CRUD</div>
              </button>

              <button
                onClick={() => fillCredentials('manager@apkafinance.com', 'Manager@123')}
                className="p-2.5 rounded-lg border border-border bg-background/50 text-left hover:border-brand/40 hover:bg-background-hover transition-all"
              >
                <div className="text-xs font-bold text-slate-200">Manager</div>
                <div className="text-[10px] text-slate-400 font-mono">Loan Approvals</div>
              </button>

              <button
                onClick={() => fillCredentials('accountant@apkafinance.com', 'Account@123')}
                className="p-2.5 rounded-lg border border-border bg-background/50 text-left hover:border-brand/40 hover:bg-background-hover transition-all"
              >
                <div className="text-xs font-bold text-slate-200">Accountant</div>
                <div className="text-[10px] text-slate-400 font-mono">EMI Reminders</div>
              </button>

              <button
                onClick={() => fillCredentials('aarav.sharma@example.com', 'User@123')}
                className="p-2.5 rounded-lg border border-border bg-background/50 text-left hover:border-brand/40 hover:bg-background-hover transition-all"
              >
                <div className="text-xs font-bold text-slate-200">Standard User</div>
                <div className="text-[10px] text-slate-400 font-mono">Client Portal</div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Form Card */}
        <div className="md:col-span-7 glass-panel p-8 md:p-10 bg-background-card/90 shadow-brand-lg border-border/60">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-2xl font-bold font-sans text-slate-100">
              Account Login
            </h2>
            <p className="text-sm text-slate-400">
              Enter your credentials below to access your financial portal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-background-input border border-border rounded-xl pl-11 pr-4 py-3 text-sm text-slate-100 focus:border-brand/50 focus:outline-none focus:ring-1 focus:ring-brand/20 transition-all font-sans"
                />
                <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5 text-left">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-background-input border border-border rounded-xl pl-11 pr-12 py-3 text-sm text-slate-100 focus:border-brand/50 focus:outline-none focus:ring-1 focus:ring-brand/20 transition-all font-sans"
                />
                <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-100 p-0.5 rounded focus:outline-none"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-hover disabled:opacity-50 text-black font-extrabold py-3.5 px-4 rounded-xl shadow-brand hover:shadow-brand-lg transition-all duration-200 flex items-center justify-center font-sans text-sm mt-8"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2.5 animate-spin" />
                  Verifying Session...
                </>
              ) : (
                <>
                  Enter Corporate Dashboard
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </button>
          </form>

          {/* Registration link */}
          <div className="text-center mt-6">
            <span className="text-xs text-slate-400">
              Need a retail banking account?{' '}
              <Link to="/register" className="text-brand font-bold hover:underline">
                Create Account
              </Link>
            </span>
          </div>

          {/* Quick Sandbox Login Indicator for Mobile */}
          <div className="block md:hidden mt-8 pt-6 border-t border-border/50 text-left">
            <p className="text-xs font-bold text-brand uppercase tracking-wider mb-2 font-mono">Mobile Quick Logins</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => fillCredentials('admin@apkafinance.com', 'Admin@123')}
                className="px-3 py-1.5 rounded bg-background border border-border text-[10px] font-bold text-slate-300"
              >
                Admin
              </button>
              <button
                onClick={() => fillCredentials('manager@apkafinance.com', 'Manager@123')}
                className="px-3 py-1.5 rounded bg-background border border-border text-[10px] font-bold text-slate-300"
              >
                Manager
              </button>
              <button
                onClick={() => fillCredentials('accountant@apkafinance.com', 'Account@123')}
                className="px-3 py-1.5 rounded bg-background border border-border text-[10px] font-bold text-slate-300"
              >
                Accountant
              </button>
              <button
                onClick={() => fillCredentials('aarav.sharma@example.com', 'User@123')}
                className="px-3 py-1.5 rounded bg-background border border-border text-[10px] font-bold text-slate-300"
              >
                User
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Login;
