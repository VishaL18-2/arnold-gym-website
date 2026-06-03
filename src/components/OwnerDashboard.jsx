import React, { useState } from 'react';
import { Users, CheckCircle, Calendar, ShieldCheck, CreditCard, Activity, ArrowRight, Trash2, Search, Clock, Plus, Filter, Bell, DollarSign, ExternalLink, Settings as SettingsIcon, CheckSquare, Mail, Lock, Eye, EyeOff, Phone, LogOut, Edit2, Trash, Wallet, TrendingUp, AlertCircle, Play } from 'lucide-react';
import { db } from '../firebase';
import { doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const OwnerDashboard = ({ users, setUsers, gymClasses, setGymClasses, trainers, setTrainers, inquiries, attendance, payments, gymSettings, handleUpdateGymSettings, notices }) => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Persist Admin Pass Code in LocalStorage
  const [storedPassCode, setStoredPassCode] = useState(() => {
    return localStorage.getItem('gymAdminPass') || '12345';
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('members'); // 'members' or 'schedule'
  const [isAddingClass, setIsAddingClass] = useState(false);
  const [newClass, setNewClass] = useState({ name: '', time: '', image: '' });
  const [selectedClassBookings, setSelectedClassBookings] = useState(null);
  const [attendanceSearch, setAttendanceSearch] = useState('');
  const [processingApprovals, setProcessingApprovals] = useState({});
  
  const [isAddingTrainer, setIsAddingTrainer] = useState(false);
  const [newTrainer, setNewTrainer] = useState({ name: '', niche: '', exp: '', image: '', phone: '' });
  const [editingTrainer, setEditingTrainer] = useState(null);
  const [editingClass, setEditingClass] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD
  const [newNotice, setNewNotice] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    if (adminEmail === 'admin@arnoldgym.com' && adminPass === storedPassCode) {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Unauthorized Access: Invalid Owner Credentials');
    }
  };

  const handleResetPassCode = (e) => {
    e.preventDefault();
    if (adminEmail === 'admin@arnoldgym.com') {
      localStorage.setItem('gymAdminPass', adminPass);
      setStoredPassCode(adminPass);
      setSuccessMsg('Pass Code Reset Successfully! You can now login.');
      setTimeout(() => {
        setIsResetMode(false);
        setSuccessMsg('');
        setAdminPass('');
      }, 3000);
    } else {
      setAuthError('Error: Recovery Email does not match our records.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-orange-600/10 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-orange-600/10 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute inset-0 bg-noise opacity-10 pointer-events-none" />
        
        <div className="w-full max-w-md z-10">
          <div className="text-center mb-10 text-white">
            <div className="bg-zinc-900 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-white/5 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 animate-shimmer opacity-20" />
              <ShieldCheck className="w-12 h-12 text-orange-500 relative z-10 transition-transform group-hover:scale-110" />
            </div>
            <h1 className="text-5xl font-black uppercase tracking-wider italic font-bebas flex items-center justify-center gap-4">
              <span className="text-white">ARNOLD</span>
              <span className="text-orange-600">GYM</span>
              <span className="text-zinc-600 font-light not-italic text-3xl ml-1">OS</span>
            </h1>
            <p className="text-zinc-600 text-[10px] mt-3 font-black uppercase tracking-[0.4em]">
              {isResetMode ? 'SYSTEM RECOVERY INITIALIZED' : 'SECURE COMMAND ACCESS REQUIRED'}
            </p>
          </div>

          <div className="bg-glass p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 animate-shimmer opacity-5 pointer-events-none" />
            {authError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-3 rounded-xl mb-6 text-xs font-bold text-center uppercase tracking-tight">
                {authError}
              </div>
            )}
            {successMsg && (
              <div className="bg-green-500/10 border border-green-500/30 text-green-500 p-3 rounded-xl mb-6 text-xs font-bold text-center uppercase tracking-tight">
                {successMsg}
              </div>
            )}

            <form onSubmit={isResetMode ? handleResetPassCode : handleLogin} className="space-y-6">
              <div>
                <label className="block text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2 ml-1">
                  {isResetMode ? 'Recovery Email' : 'Email Identifier'}
                </label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-orange-500 transition-colors" />
                  <input 
                    type="email" 
                    required
                    placeholder="admin@arnoldgym.com"
                    autoComplete="on"
                    className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl focus:outline-none focus:border-orange-500 transition-all font-medium placeholder:text-zinc-800"
                    value={adminEmail}
                    onChange={e => { setAdminEmail(e.target.value); setAuthError(''); }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2 ml-1">
                  {isResetMode ? 'New Secure Pass Code' : 'Secure Pass Code'}
                </label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 group-focus-within:text-orange-500 transition-colors" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    required
                    placeholder="••••••••"
                    autoComplete={isResetMode ? "new-password" : "current-password"}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 pl-12 pr-12 rounded-2xl focus:outline-none focus:border-orange-500 transition-all font-medium placeholder:text-zinc-800"
                    value={adminPass}
                    onChange={e => { setAdminPass(e.target.value); setAuthError(''); }}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700 hover:text-orange-500 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-black uppercase tracking-widest py-5 rounded-2xl transition-all shadow-xl shadow-orange-600/20 flex items-center justify-center gap-2 group active:scale-[0.98]"
              >
                {isResetMode ? 'Reset Pass Code' : 'Authenticate Access'}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
            
            <div className="mt-6 text-center">
              <button 
                onClick={() => { setIsResetMode(!isResetMode); setAuthError(''); setSuccessMsg(''); }}
                className="text-zinc-500 hover:text-white text-[10px] font-bold uppercase tracking-widest transition-colors"
              >
                {isResetMode ? '← Back to Login' : 'Forgot Pass Code?'}
              </button>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/')} 
            className="w-full text-zinc-600 hover:text-orange-500 text-[10px] font-black uppercase tracking-[0.3em] py-8 transition-colors"
          >
            ← Back to Public Site
          </button>
        </div>
      </div>
    );
  }

  // Dashboard logic
  const getDaysRemaining = (expiryDate) => {
    if (!expiryDate) return 30;
    const [day, monthStr, year] = expiryDate.split(' ');
    const months = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
    const exp = new Date(year, months[monthStr], day);
    const now = new Date();
    const diff = exp - now;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const expiringCount = (users || []).filter(u => getDaysRemaining(u.expiryDate) <= 7 && getDaysRemaining(u.expiryDate) > 0).length;
  const pendingDues = (users || []).filter(u => u.paymentStatus === 'DUE' || (!u.activePlan && u.paymentStatus !== 'PAID')).length * 600;

  const stats = [
    { label: 'Total Members', value: (users || []).length || 0, icon: <Users size={20} />, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'Today Attendance', value: (attendance || []).filter(a => a.date === new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })).length, icon: <Activity size={20} />, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Expiring Soon', value: expiringCount, icon: <Bell size={20} />, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
    { label: 'Total Revenue', value: `₹${(payments || []).reduce((acc, curr) => acc + (curr.amount || 0), 0).toLocaleString()}`, icon: <DollarSign size={20} />, color: 'text-green-500', bg: 'bg-green-500/10' }
  ];

  const handleImageUpload = (e, callback) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddClass = async (e) => {
    e.preventDefault();
    if (!newClass.name || !newClass.time) return;
    const id = Date.now().toString();
    const classToAdd = { ...newClass, id, image: newClass.image || "https://images.unsplash.com/photo-1541534741688-6078c64b52d3?q=80&w=2940&auto=format&fit=crop" };
    await setDoc(doc(db, "classes", id), classToAdd);
    setNewClass({ name: '', time: '', image: '' });
    setIsAddingClass(false);
  };

  const handleDeleteClass = async (id) => {
    if (window.confirm('Remove this class?')) {
      await deleteDoc(doc(db, "classes", id));
    }
  };

  const handleUpdateClass = async (e) => {
    e.preventDefault();
    await setDoc(doc(db, "classes", editingClass.id), editingClass);
    setEditingClass(null);
  };

  const handleTogglePayment = async (email) => {
    const user = users.find(u => u.email === email);
    if (user) {
      const newStatus = (user.paymentStatus === 'PAID' || (user.activePlan && user.paymentStatus !== 'DUE')) ? 'DUE' : 'PAID';
      await updateDoc(doc(db, "members", email), { paymentStatus: newStatus });
    }
  };

  const handleAddTrainer = async (e) => {
    e.preventDefault();
    const id = Date.now().toString();
    const trainerToAdd = { ...newTrainer, id, image: newTrainer.image || "https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=2787&auto=format&fit=crop" };
    await setDoc(doc(db, "trainers", id), trainerToAdd);
    setNewTrainer({ name: '', niche: '', exp: '', image: '', phone: '' });
    setIsAddingTrainer(false);
  };

  const handleUpdateTrainer = async (e) => {
    e.preventDefault();
    await setDoc(doc(db, "trainers", editingTrainer.id), editingTrainer);
    setEditingTrainer(null);
  };

  const handleDeleteTrainer = async (id) => {
    if (window.confirm('Remove this trainer?')) {
      await deleteDoc(doc(db, "trainers", id));
    }
  };

  const handleDeleteInquiry = async (id) => {
    if (!id) {
      alert("Error: Lead ID missing.");
      return;
    }
    if (window.confirm('Remove this inquiry permanently?')) {
      try {
        await deleteDoc(doc(db, "inquiries", id));
        alert("Inquiry removed successfully.");
      } catch (err) {
        console.error("Delete failed:", err);
        alert("Critical Error: Failed to remove inquiry from database.");
      }
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm(`ELITE OVERRIDE: Permanently erase this entity from system database?`)) {
      try {
        await deleteDoc(doc(db, "members", id));
        setSuccessMsg("ENTITY ERASED: Member protocol finalized.");
        setTimeout(() => setSuccessMsg(''), 3000);
      } catch (err) {
        alert("CRITICAL ERROR: Failed to sync deletion with archive.");
      }
    }
  };

  const handleCheckIn = async (user) => {
    const id = `${user.email}_${Date.now()}`;
    const now = new Date();
    await setDoc(doc(db, "attendance", id), {
      memberEmail: user.email, memberName: user.name,
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      date: now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      timestamp: Date.now()
    });
  };

  const handleDeleteAttendance = async (logId) => {
    if (!logId) {
      alert("Error: Record ID missing. Cannot erase from archive.");
      return;
    }
    if (window.confirm("ELITE OVERRIDE: Delete this check-in record from archive permanently?")) {
      try {
        await deleteDoc(doc(db, "attendance", logId));
        alert("System Sync: Attendance Record Erased Successfully.");
      } catch (err) {
        console.error("Delete failed:", err);
        alert("CRITICAL ERROR: Access denied to archive logs.");
      }
    }
  };

  const handleApprovePlan = async (user) => {
    if (!user.id) return;
    setProcessingApprovals(prev => ({ ...prev, [user.id]: true }));
    try {
        const expDate = new Date();
        expDate.setMonth(expDate.getMonth() + 1);
        const expiryStr = expDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        
        await updateDoc(doc(db, "members", user.id), {
          activePlan: { name: user.planRequest.name, startDate: new Date().toLocaleDateString() },
          expiryDate: expiryStr,
          paymentStatus: 'PAID',
          planRequest: null,
          lastTransactionId: paymentId 
        });

        // SAVE TO PAYMENT HISTORY
        const paymentId = `PAY_${Date.now()}`;
        await setDoc(doc(db, "payments", paymentId), {
          memberEmail: user.email,
          memberName: user.name,
          planName: user.planRequest.name,
          amount: 600, // Based on Pricing.jsx
          method: user.planRequest.method || 'CASH',
          date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
          timestamp: Date.now()
        });

        setSuccessMsg(`ACCESS AUTHORIZED: ${user.name} is now Elite.`);
        setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
        console.error("Authorization failed:", err);
    } finally {
        setProcessingApprovals(prev => {
            const copy = { ...prev };
            delete copy[user.id];
            return copy;
        });
    }
  };

  const handleAddNotice = async (e) => {
    e.preventDefault();
    if (!newNotice.trim()) return;
    const id = Date.now().toString();
    await setDoc(doc(db, "notices", id), { message: newNotice, timestamp: Date.now() });
    setNewNotice('');
  };

  const handleDeleteNotice = async (id) => {
    await deleteDoc(doc(db, "notices", id));
  };

  const calculateStreak = (email) => {
    if (!attendance || !email) return 0;
    const userLogs = attendance
      .filter(log => log.memberEmail === email)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (userLogs.length === 0) return 0;

    let streak = 0;
    const getDateStr = (daysAgo) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const logDates = new Set(userLogs.map(l => l.date));
    const checkedInToday = logDates.has(getDateStr(0));
    const checkedInYesterday = logDates.has(getDateStr(1));

    if (!checkedInToday && !checkedInYesterday) return 0;

    let currentDay = checkedInToday ? 0 : 1;
    while (logDates.has(getDateStr(currentDay))) {
      streak++;
      currentDay++;
    }
    return streak;
  };

  const handleRejectPlan = async (user) => {
    if (!user.id) return;
    if (window.confirm(`ELITE OVERRIDE: Reject and Discard plan request for ${user.name}?`)) {
      try {
        await updateDoc(doc(db, "members", user.id), {
          planRequest: null
        });
        alert("Request Discarded.");
      } catch (err) {
        alert("Error: Database sync failed during rejection.");
      }
    }
  };

  const pendingApprovalsCount = (users || []).filter(u => u.planRequest?.status === 'PENDING').length;

  const filteredUsers = (users || []).filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.memberId?.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex relative overflow-hidden font-sans">
      <div className="absolute inset-0 bg-noise opacity-[0.02] pointer-events-none" />
      
      {/* Sidebar */}
      <div className="w-72 bg-zinc-900/50 backdrop-blur-2xl border-r border-white/5 flex flex-col hidden md:flex z-20">
        <div className="p-8 border-b border-white/5">
          <h2 className="text-4xl font-black italic font-bebas tracking-wide flex items-center gap-2">
            <span className="text-white">ARNOLD</span>
            <span className="text-orange-500">GYM</span>
          </h2>
        </div>
        
        <nav className="flex-1 p-6 space-y-3">
          {['members', 'approvals', 'schedule', 'trainers', 'leads', 'attendance', 'payments', 'settings'].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full flex items-center space-x-4 px-5 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all relative overflow-hidden ${
                activeTab === tab ? 'bg-orange-600 text-white shadow-2xl' : 'text-zinc-500 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="relative">
                {tab === 'members' && <Users size={16} />}
                {tab === 'approvals' && <CheckCircle size={16} />}
                {tab === 'schedule' && <Calendar size={16} />}
                {tab === 'trainers' && <ShieldCheck size={16} />}
                {tab === 'leads' && <Mail size={16} />}
                {tab === 'attendance' && <CheckSquare size={16} />}
                {tab === 'payments' && <CreditCard size={16} />}
                {tab === 'settings' && <SettingsIcon size={16} />}
                {tab === 'approvals' && pendingApprovalsCount > 0 && (
                   <span className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
                )}
              </div>
              <span className="relative z-10">
                {tab === 'members' ? 'Database' : 
                 tab === 'approvals' ? `Verify Plans (${pendingApprovalsCount})` : 
                 tab === 'trainers' ? 'Elite Staff' : 
                 tab === 'leads' ? 'Inbound Leads' : 
                 tab === 'payments' ? 'Revenue' : 
                 tab === 'settings' ? 'System Settings' : 
                 tab === 'notices' ? 'Broadcasts' : tab}
              </span>
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-zinc-800">
          <button onClick={() => navigate('/')} className="w-full flex items-center justify-center space-x-2 text-zinc-500 hover:text-white p-4 hover:bg-zinc-800 rounded-lg transition-colors text-xs font-bold uppercase tracking-widest">
            <LogOut size={18} />
            <span>Back to Site</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-zinc-900/50 border-b border-zinc-800 p-6 flex justify-between items-center backdrop-blur-sm z-10">
          <h1 className="text-2xl font-black text-white uppercase tracking-tight">{activeTab} Management</h1>
          <div className="flex items-center gap-4">
            {activeTab === 'members' && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input type="text" placeholder="Search members..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-zinc-950 border border-zinc-800 text-white pl-10 pr-4 py-2 rounded-xl focus:border-orange-500 outline-none transition-all" />
              </div>
            )}
            {activeTab === 'schedule' && (
              <button onClick={() => setIsAddingClass(true)} className="bg-orange-600 hover:bg-orange-500 text-white px-5 py-2.5 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-orange-600/20 active:scale-95 transition-all">+ Add Class</button>
            )}
            {activeTab === 'trainers' && (
              <button onClick={() => setIsAddingTrainer(true)} className="bg-orange-600 hover:bg-orange-500 text-white px-5 py-2.5 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-orange-600/20 active:scale-95 transition-all">+ Add Staff</button>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800 backdrop-blur-sm relative overflow-hidden group hover:border-zinc-700 transition-all">
                <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em]">{stat.label}</p>
                <h3 className={`text-2xl font-black mt-2 ${stat.color}`}>{stat.value}</h3>
                <div className={`absolute right-6 top-6 p-2 rounded-xl ${stat.bg} ${stat.color}`}>{stat.icon}</div>
              </div>
            ))}
          </div>

          {activeTab === 'members' && (
            <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800 overflow-hidden backdrop-blur-sm">
              {successMsg && (
                <div className="m-4 bg-green-500/10 border border-green-500/50 text-green-500 p-3 rounded-xl text-[10px] font-black uppercase tracking-widest animate-in zoom-in-95">
                  {successMsg}
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-zinc-950/30 text-zinc-500 text-[10px] uppercase font-black tracking-widest border-b border-zinc-800">
                    <tr><th className="p-4">Member ID</th><th className="p-4">Member Profile</th><th className="p-4">Consistency</th><th className="p-4">Expiry</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/30">
                    {filteredUsers.map((u, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors group">
                        <td className="p-4">
                           <span className="text-orange-500 font-black text-[10px] bg-orange-500/10 px-2 py-1 rounded border border-orange-500/20 uppercase tracking-widest">{u.memberId || 'PENDING'}</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-orange-500 font-black overflow-hidden shadow-inner">
                              {u.photo ? <img src={u.photo} className="w-full h-full object-cover" alt="" /> : u.name?.charAt(0)}
                            </div>
                             <div><p className="font-black uppercase tracking-tight text-white mb-0.5">{u.name}</p><p className="text-[10px] text-zinc-500">{u.email}</p></div>
                          </div>
                        </td>
                        <td className="p-4 text-orange-500 font-black text-[10px] italic">
                           <div className="flex items-center gap-1.5 px-2 py-1 bg-orange-500/5 border border-orange-500/10 rounded-lg w-fit">
                              <Activity size={10} className="text-orange-500/50" />
                              <span>{calculateStreak(u.email)} DAY STREAK</span>
                           </div>
                        </td>
                        <td className="p-4 text-zinc-400 text-xs font-bold uppercase">{u.expiryDate || 'N/A'}</td>
                        <td className="p-4">
                          <button onClick={() => handleTogglePayment(u.email)} className={`px-2 py-1 text-[8px] font-black rounded border transition-all ${u.paymentStatus === 'PAID' ? 'text-green-500 border-green-500/20 bg-green-500/5' : 'text-red-500 border-red-500/20 bg-red-500/5'}`}>
                            {u.paymentStatus === 'PAID' ? 'PAID' : 'DUE'}
                          </button>
                        </td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => handleDeleteUser(u.id)} 
                            className="p-3 bg-zinc-950/50 text-zinc-700 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all border border-zinc-800 hover:border-red-500/20 shadow-inner group"
                          >
                             <Trash2 size={16} className="group-hover:scale-110 transition-transform" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'schedule' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
              {(gymClasses || []).length > 0 ? (gymClasses || []).map(cl => (
                <div key={cl.id} className="bg-zinc-900/40 rounded-3xl border border-zinc-800 overflow-hidden backdrop-blur-sm group hover:border-orange-500/30 transition-all">
                  <div className="h-48 relative overflow-hidden">
                    <img src={cl.image} className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                    <div className="absolute top-4 right-4 flex gap-2">
                      <button onClick={() => setEditingClass(cl)} className="p-2.5 bg-black/60 text-orange-500 rounded-xl hover:bg-orange-500 hover:text-white transition-all border border-white/5"><Edit2 size={16} /></button>
                      <button onClick={() => handleDeleteClass(cl.id)} className="p-2.5 bg-black/60 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-white/5"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-orange-500 font-black text-[10px] uppercase tracking-[0.3em] mb-2 italic underline underline-offset-4">{cl.time}</p>
                    <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter">{cl.name}</h4>
                  </div>
                </div>
              )) : (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-zinc-800 rounded-[3rem] group hover:border-orange-500/20 transition-all">
                  <Calendar size={48} className="text-zinc-800 mx-auto mb-6 group-hover:text-orange-500/50 transition-colors" />
                  <p className="text-zinc-600 font-black uppercase tracking-[0.3em] text-[10px] mb-8">System Schedule Offline</p>
                  <button onClick={() => { setNewClass({ name: 'Strength & Conditioning', time: '06:00 AM - 07:00 AM', image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2940&auto=format&fit=crop' }); setIsAddingClass(true); }} className="bg-zinc-900 border border-zinc-800 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:border-orange-500 hover:text-orange-500 transition-all">Initialize Default Class</button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'trainers' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
              {(trainers || []).length > 0 ? (trainers || []).map(t => (
                <div key={t.id} className="bg-zinc-900/40 rounded-3xl border border-zinc-800 overflow-hidden backdrop-blur-sm group hover:border-orange-500/30 transition-all">
                  <div className="h-48 relative overflow-hidden">
                    <img src={t.image} className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                    <div className="absolute top-4 right-4 flex gap-2">
                       <button onClick={() => setEditingTrainer(t)} className="p-2.5 bg-black/60 text-orange-500 rounded-xl hover:bg-orange-500 hover:text-white transition-all border border-white/5"><Edit2 size={16} /></button>
                       <button onClick={() => handleDeleteTrainer(t.id)} className="p-2.5 bg-black/60 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-white/5"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-orange-500 font-black text-[10px] uppercase tracking-[0.3em] mb-1 italic">{t.exp} EXPERIENCE</p>
                    <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter mb-2">{t.name}</h4>
                    <div className="flex items-center justify-between">
                       <span className="text-zinc-500 text-[9px] font-black uppercase tracking-widest">{t.niche}</span>
                       <span className="text-orange-500/50 text-[10px] font-black flex items-center gap-2"><Phone size={10} /> {t.phone}</span>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-zinc-800 rounded-[3rem] group hover:border-orange-500/20 transition-all">
                  <ShieldCheck size={48} className="text-zinc-800 mx-auto mb-6 group-hover:text-orange-500/50 transition-colors" />
                  <p className="text-zinc-600 font-black uppercase tracking-[0.3em] text-[10px] mb-8">No Elite Staff Registered</p>
                  <button 
                    onClick={() => {
                      setNewTrainer({ name: 'Vikram "The Beast" Singh', niche: 'Calisthenics & Powerlifting', exp: '12 Years', image: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=2787&auto=format&fit=crop', phone: '9876543210' });
                      setIsAddingTrainer(true);
                    }}
                    className="bg-zinc-900 border border-zinc-700 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:border-orange-500 hover:text-orange-500 transition-all"
                  >
                    + Enlist Lead Trainer Template
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'leads' && (
            <div className="space-y-6">
              {(inquiries || []).sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).map(lead => (
                <div key={lead.id} className={`rounded-3xl border p-8 backdrop-blur-sm group transition-all flex flex-col md:flex-row justify-between gap-8 ${lead.type === 'FREE_TRIAL' ? 'bg-orange-500/5 border-orange-500/20 hover:border-orange-500/40' : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'}`}>
                  <div className="flex flex-col gap-2 min-w-[200px]">
                     <div className="flex items-center gap-4 mb-2">
                        <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center font-black text-lg ${lead.type === 'FREE_TRIAL' ? 'bg-orange-500/20 border-orange-500/30 text-orange-500 shadow-lg shadow-orange-500/20' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}>{lead.name?.charAt(0).toUpperCase()}</div>
                        <div>
                          <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">{lead.name}</h4>
                          <span className={`text-[8px] px-3 py-1 rounded-full font-black uppercase tracking-[0.2em] ${lead.type === 'FREE_TRIAL' ? 'bg-orange-600 text-white' : 'bg-zinc-800 text-zinc-500'}`}>{lead.type === 'FREE_TRIAL' ? '7-Day Free Trial' : 'Inquiry'}</span>
                        </div>
                     </div>
                     <div className="space-y-2">
                        <p className="text-zinc-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2"><Phone size={12} className="text-orange-500" /> {lead.phone}</p>
                        <p className="text-zinc-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 max-w-[180px] truncate"><Mail size={12} className="text-orange-500" /> {lead.email}</p>
                     </div>
                  </div>
                  <div className="flex-1 bg-zinc-950/50 p-6 rounded-[2rem] border border-white/5 flex items-center relative overflow-hidden group/box">
                    {lead.type === 'FREE_TRIAL' ? (
                      <div className="w-full flex flex-col sm:flex-row justify-around items-center gap-8 py-2">
                        <div className="text-center group-hover/box:scale-110 transition-transform"><p className="text-zinc-600 text-[8px] font-black uppercase mb-1">REGISTERED</p><p className="text-white font-black italic uppercase tracking-widest text-sm">{lead.date}</p></div>
                        <div className="w-8 h-px bg-zinc-800 hidden sm:block" />
                        <div className="text-center group-hover/box:scale-110 transition-transform"><p className="text-orange-600 text-[8px] font-black uppercase mb-1">EXPIRATION</p><p className="text-orange-500 font-black italic uppercase tracking-widest text-xl animate-pulse">{lead.expiryDate}</p></div>
                      </div>
                    ) : <p className="italic text-zinc-400 text-sm leading-relaxed px-4">"{lead.message || 'No specific message.'}"</p>}
                    <Clock className="absolute -right-6 -bottom-6 w-32 h-32 text-white/5 opacity-50 group-hover/box:text-orange-500/10 transition-all duration-700" />
                  </div>
                  <div className="flex items-center gap-3 shrink-0 self-start md:self-center">
                    <a href={`tel:${lead.phone}`} className="p-5 bg-zinc-950 border border-zinc-800 rounded-2xl text-orange-500 hover:bg-orange-500 hover:text-white transition-all shadow-xl active:scale-95"><Phone size={24} /></a>
                    <button onClick={() => handleDeleteInquiry(lead.id)} className="p-5 bg-zinc-950 border border-zinc-800 rounded-2xl text-zinc-600 hover:text-red-500 hover:border-red-500/40 transition-all shadow-xl active:scale-95"><Trash2 size={24} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="animate-in slide-in-from-bottom-5 duration-200">
              <div className="bg-zinc-900/40 rounded-[2.5rem] border border-zinc-800 p-8 backdrop-blur-sm relative overflow-hidden flex flex-col shadow-2xl min-h-[600px]">
                <div className="flex items-center justify-between mb-8">
                   <div className="flex flex-col">
                      <h3 className="text-xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
                        <Activity className="text-blue-500" /> 
                        {selectedDate === new Date().toISOString().split('T')[0] ? "TODAY'S ATTENDANCE LOG" : "ARCHIVE ATTENDANCE LOG"}
                      </h3>
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest mt-1 ml-8 italic">
                         {new Date(selectedDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                      </p>
                   </div>
                   <div className="flex items-center gap-3">
                      <div className="flex flex-col items-end hidden md:flex">
                        <span className="text-[7px] text-zinc-600 font-bold uppercase tracking-widest">Monthly Summary</span>
                        <span className="text-blue-500 font-black text-xs uppercase tracking-tighter">
                          {attendance.filter(a => {
                            const logMonth = a.date.split(' ')[1]; 
                            const selectedMonth = new Date(selectedDate).toLocaleDateString('en-IN', { month: 'short' });
                            return logMonth === selectedMonth;
                          }).length} Sessions
                        </span>
                      </div>
                      <div className="relative group">
                         <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-blue-400 rounded-xl blur opacity-25 group-hover:opacity-50 transition-all" />
                         <label className="relative bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl cursor-pointer hover:bg-zinc-900 transition-all flex items-center gap-2">
                           <Calendar size={18} className="text-blue-500" />
                           <input 
                             type="date" 
                             className="absolute inset-0 opacity-0 cursor-pointer"
                             value={selectedDate}
                             onChange={(e) => setSelectedDate(e.target.value)}
                           />
                         </label>
                      </div>
                   </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {attendance.filter(a => a.date === new Date(selectedDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }))
                      .sort((a,b) => (b.timestamp || 0) - (a.timestamp || 0))
                      .map((log, idx) => {
                        const user = users.find(u => u.email === log.memberEmail);
                        return (
                          <div key={idx} className="bg-zinc-950/60 border border-zinc-800 p-5 rounded-3xl flex items-center justify-between group hover:border-blue-500/30 transition-all animate-in slide-in-from-right-5">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden shrink-0 shadow-inner group-hover:border-blue-500/50 transition-all">
                                {user?.photo ? <img src={user.photo} className="w-full h-full object-cover" alt="" /> : <Users size={20} className="text-zinc-800" />}
                              </div>
                              <div>
                                 <h4 className="text-sm font-black text-white uppercase italic tracking-tight">{log.memberName}</h4>
                                 <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[8px] font-black text-orange-500 bg-orange-500/10 px-1.5 py-0.5 rounded border border-orange-500/20">{user?.memberId || 'N/A'}</span>
                                    <span className="text-[8px] font-black text-zinc-500 flex items-center gap-1 uppercase tracking-widest"><Clock size={8} /> {log.time}</span>
                                 </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                               <div className="text-right flex flex-col items-end">
                                  <span className={`text-[7px] font-black uppercase tracking-[0.2em] px-2 py-1 rounded ${user?.activePlan ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                     {user?.activePlan ? 'Elite Active' : 'Access Due'}
                                  </span>
                               </div>
                               <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteAttendance(log.id);
                                  }} 
                                  className="p-2.5 text-red-500 hover:text-white bg-red-500/10 hover:bg-red-500 border border-red-500/20 rounded-xl transition-all shadow-xl group"
                                  title="Remove Check-in Record"
                               >
                                  <Trash2 size={16} />
                               </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                  
                  {attendance.filter(a => a.date === new Date(selectedDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })).length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center py-20 opacity-20 grayscale">
                       <Clock size={40} className="mb-4" />
                       <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Personnel Check-ins Logged for this Date</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'approvals' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-5 duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase">PLAN <span className="text-orange-500">VERIFICATION</span></h3>
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.4em]">Review and Authorize Membership Requests</p>
                </div>
              </div>

              {successMsg && (
                <div className="bg-green-600/10 border border-green-500/50 text-green-500 p-4 rounded-3xl mb-8 flex items-center gap-3 animate-in zoom-in-95">
                   <ShieldCheck size={18} />
                   <span className="text-[10px] font-black uppercase tracking-[0.2em]">{successMsg}</span>
                </div>
              )}

              {users.filter(u => u.planRequest?.status === 'PENDING').length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {users.filter(u => u.planRequest?.status === 'PENDING').map((u, i) => (
                    <div key={i} className="bg-zinc-900/40 border border-zinc-800 p-8 rounded-[2.5rem] relative overflow-hidden group hover:border-orange-500/20 transition-all shadow-2xl animate-in slide-in-from-bottom-3">
                       <div className="absolute top-0 right-0 p-4">
                          <span className="bg-orange-500/10 text-orange-500 text-[8px] font-black uppercase px-2 py-1 rounded border border-orange-500/20">NEW REQUEST</span>
                       </div>
                       
                       <div className="flex items-center gap-6 mb-8">
                          <div className="w-16 h-16 rounded-2xl bg-zinc-800 border-2 border-zinc-700 flex items-center justify-center overflow-hidden">
                             {u.photo ? <img src={u.photo} className="w-full h-full object-cover" alt="" /> : <Users size={24} className="text-zinc-600" />}
                          </div>
                          <div>
                             <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">{u.name}</h4>
                             <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">{u.email}</p>
                             <p className="text-orange-500 text-[10px] font-black uppercase tracking-widest mt-1">ID: {u.memberId}</p>
                          </div>
                       </div>

                        <div className="bg-zinc-950/50 p-6 rounded-2xl border border-white/5 mb-8 flex justify-between items-center">
                          <div>
                            <p className="text-zinc-600 text-[8px] font-black uppercase tracking-[0.4em] mb-2">REQUESTED ACCESS</p>
                            <h5 className="text-white font-black italic uppercase text-lg">{u.planRequest.name}</h5>
                          </div>
                          <div className="text-right">
                            <p className="text-zinc-600 text-[8px] font-black uppercase tracking-[0.4em] mb-2">PAYMENT MODE</p>
                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${u.planRequest.method === 'upi' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' : 'bg-green-500/10 text-green-500 border border-green-500/20'}`}>
                               {u.planRequest.method || 'CASH'}
                            </span>
                          </div>
                       </div>

                       <div className="grid grid-cols-2 gap-4 relative z-50">
                          <button 
                            disabled={processingApprovals[u.id]}
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleApprovePlan(u);
                            }}
                            className="bg-orange-600 hover:bg-orange-500 disabled:bg-zinc-800 text-white font-black uppercase py-4 rounded-2xl flex items-center justify-center gap-2 transition-all text-[10px] tracking-widest shadow-xl shadow-orange-600/20 disabled:shadow-none cursor-pointer"
                          >
                             {processingApprovals[u.id] ? (
                                <Activity size={16} className="animate-spin" />
                             ) : <CheckCircle size={16} />} 
                             {processingApprovals[u.id] ? 'Authorizing...' : 'Authorize'}
                          </button>
                          <button 
                            disabled={processingApprovals[u.id]}
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              handleRejectPlan(u);
                            }}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-black uppercase py-4 rounded-2xl flex items-center justify-center gap-2 transition-all text-[10px] tracking-widest disabled:opacity-20 cursor-pointer"
                          >
                             <X size={16} /> Discard
                          </button>
                       </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-32 text-center border-2 border-dashed border-zinc-800 rounded-[3rem] animate-pulse">
                   <ShieldCheck className="text-zinc-900 mx-auto mb-6" size={60} />
                   <h4 className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.5em] ">No Pending Authorizations Found</h4>
                   <p className="text-zinc-800 text-[10px] font-bold uppercase mt-2">All members are correctly synchronized with the system.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-5 duration-200">
              <div className="flex items-center justify-between">
                <div>
                   <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase">REVENUE <span className="text-orange-500">HISTORY</span></h3>
                   <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.4em]">Audit Trail of Membership Transactions</p>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl flex items-center gap-4">
                   <div className="text-right">
                      <p className="text-zinc-600 text-[8px] font-black uppercase ml-1">Total Accumulated</p>
                      <h4 className="text-orange-500 text-2xl font-black italic tracking-tighter uppercase leading-none">₹{(payments || []).reduce((acc, curr) => acc + (curr.amount || 0), 0).toLocaleString()}</h4>
                   </div>
                   <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center text-orange-500 border border-orange-500/20"><DollarSign size={24} /></div>
                </div>
              </div>

              <div className="bg-zinc-900/40 rounded-[2.5rem] border border-zinc-800 overflow-hidden backdrop-blur-sm shadow-2xl">
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                       <thead className="bg-zinc-950/30 text-zinc-500 text-[10px] uppercase font-black tracking-widest border-b border-zinc-800">
                          <tr>
                             <th className="p-6">Transaction ID</th>
                             <th className="p-6">Entity Profile</th>
                             <th className="p-6">Plan Protocol</th>
                             <th className="p-6">Amount</th>
                             <th className="p-6">Method</th>
                             <th className="p-6">Date</th>
                             <th className="p-6 text-right">Receipt</th>
                          </tr>
                       </thead>
                       <tbody className="divide-y divide-zinc-800/30">
                          {(payments || []).sort((a,b) => (b.timestamp || 0) - (a.timestamp || 0)).map((pay, i) => (
                             <tr key={i} className="hover:bg-white/5 transition-colors group">
                                <td className="p-6 font-mono text-[9px] text-zinc-500 uppercase tracking-widest">{pay.id}</td>
                                <td className="p-6">
                                   <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-orange-500 font-black shadow-inner italic uppercase">{pay.memberName?.charAt(0)}</div>
                                      <div>
                                         <p className="font-black uppercase tracking-tight text-white mb-0.5">{pay.memberName}</p>
                                         <p className="text-[10px] text-zinc-500">{pay.memberEmail}</p>
                                      </div>
                                   </div>
                                </td>
                                <td className="p-6"><span className="bg-blue-600/10 text-blue-500 text-[8px] font-black uppercase px-2 py-1 rounded border border-blue-500/20">{pay.planName}</span></td>
                                <td className="p-6 text-green-500 font-black text-sm italic tracking-tighter">₹{pay.amount}</td>
                                <td className="p-6">
                                   <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${pay.method === 'upi' ? 'text-blue-500 border-blue-500/20 bg-blue-500/5' : 'text-green-500 border-green-500/20 bg-green-500/5'}`}>
                                      {pay.method || 'CASH'}
                                   </span>
                                </td>
                                <td className="p-6 text-zinc-400 text-[10px] font-black uppercase">{pay.date}</td>
                                <td className="p-6 text-right"><button onClick={() => alert('Security Archive: Transaction record is permanent.')} className="text-zinc-600 hover:text-orange-500 p-2 border border-transparent hover:border-orange-500/20 rounded-xl transition-all"><X size={16} className="rotate-45" /></button></td>
                             </tr>
                          ))}
                          {(!payments || payments.length === 0) && (
                             <tr>
                                <td colSpan="6" className="p-20 text-center opacity-30 grayscale items-center flex flex-col gap-4">
                                   <Activity size={40} className="mx-auto" />
                                   <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Financial Transactions Archived</p>
                                </td>
                             </tr>
                          )}
                       </tbody>
                    </table>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'notices' && (
            <div className="max-w-4xl mx-auto space-y-12 animate-in slide-in-from-bottom-5 duration-200">
               <div className="text-center">
                  <h3 className="text-4xl font-black text-white italic tracking-tighter uppercase">BROADCAST <span className="text-orange-500">CENTER</span></h3>
                  <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.6em] mt-2">Deploy Global Announcements Across Platform</p>
               </div>

               <div className="bg-zinc-900/40 p-10 rounded-[3rem] border border-zinc-800 backdrop-blur-sm shadow-2xl">
                  <form onSubmit={handleAddNotice} className="flex gap-4">
                     <div className="relative flex-1 group">
                        <Bell size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-orange-500 transition-colors" />
                        <input 
                           type="text" 
                           placeholder="Type your elite broadcast message..." 
                           className="w-full bg-zinc-950 border border-zinc-800 focus:border-orange-500 p-6 pl-16 rounded-3xl text-white outline-none transition-all font-black uppercase tracking-tight"
                           value={newNotice}
                           onChange={e => setNewNotice(e.target.value)}
                        />
                     </div>
                     <button type="submit" className="bg-orange-600 hover:bg-orange-500 text-white font-black px-10 rounded-3xl transition-all shadow-xl shadow-orange-600/20 active:scale-95 uppercase tracking-widest text-[10px]">Deploy Notice</button>
                  </form>
               </div>

               <div className="space-y-4">
                  <p className="text-zinc-600 text-[8px] font-black uppercase tracking-[0.4em] ml-2">Active Broadcast Archives</p>
                  {(notices || []).sort((a,b) => b.timestamp - a.timestamp).map((notice, i) => (
                     <div key={i} className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl flex items-center justify-between group hover:border-zinc-700 transition-all">
                        <div className="flex items-center gap-6">
                           <div className="w-12 h-12 bg-zinc-950 rounded-2xl flex items-center justify-center text-orange-500 border border-zinc-800 group-hover:bg-orange-600 group-hover:text-white transition-all">
                              <Bell size={20} />
                           </div>
                           <p className="text-white font-black uppercase tracking-tight text-lg">{notice.message}</p>
                        </div>
                        <button onClick={() => handleDeleteNotice(notice.id)} className="p-4 bg-zinc-950/50 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all border border-zinc-800 hover:border-red-500/20"><Trash2 size={20} /></button>
                     </div>
                  ))}
                  {notices.length === 0 && (
                     <div className="py-20 text-center opacity-20 grayscale flex flex-col items-center gap-4">
                        <Activity size={48} />
                        <p className="text-[10px] font-black uppercase tracking-[0.5em]">No Global Broadcasts Active</p>
                     </div>
                  )}
               </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-in slide-in-from-bottom-5 duration-200">
               <div className="flex items-center justify-between mb-12">
                 <div>
                   <h2 className="text-4xl font-black italic uppercase tracking-tighter">System <span className="text-orange-500">Settings</span></h2>
                   <p className="text-zinc-500 text-[10px] font-black tracking-[0.3em] uppercase mt-2">Global UI & Media Configuration</p>
                 </div>
               </div>

               <div className="grid grid-cols-1 gap-8">
                  <div className="bg-zinc-900/40 rounded-[2.5rem] border border-zinc-800 p-8 backdrop-blur-sm relative overflow-hidden shadow-2xl">
                    <div className="flex items-center gap-4 mb-8">
                       <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                          <Activity className="text-orange-500" />
                       </div>
                       <div>
                          <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Gym Tour Video</h3>
                          <p className="text-[9px] text-zinc-500 uppercase font-black tracking-widest mt-1">Configure your main website video showcase</p>
                       </div>
                    </div>

                    <div className="space-y-6">
                       <div>
                          <label className="block text-zinc-600 text-[10px] font-black uppercase tracking-widest mb-3">Video Embed URL (YouTube or Direct MP4 Link)</label>
                          <div className="relative group">
                             <input 
                               type="text" 
                               className="w-full bg-zinc-950 border border-zinc-800 text-white p-5 rounded-2xl outline-none focus:border-orange-500 transition-all font-medium pr-16"
                               placeholder="e.g. https://www.youtube.com/embed/XXXXXX"
                               defaultValue={gymSettings?.tourVideoUrl || ''}
                               onBlur={(e) => handleUpdateGymSettings({ tourVideoUrl: e.target.value })}
                             />
                             <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-700">
                                <Plus size={20} />
                             </div>
                          </div>
                          <p className="text-zinc-700 text-[8px] mt-4 font-black uppercase tracking-[0.2em] leading-relaxed">
                             Note: Put the video link here. YouTube codes use /embed/ format. For computer files, please upload to a drive and paste the direct link here.
                          </p>
                       </div>

                       <div className="pt-8 border-t border-zinc-900 mt-8">
                          <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4">Live Preview</h4>
                          <div className="aspect-video bg-zinc-950 rounded-[2rem] overflow-hidden border border-zinc-800">
                             <iframe 
                               src={gymSettings?.tourVideoUrl}
                               className="w-full h-full"
                               frameBorder="0"
                               allowFullScreen
                             />
                          </div>
                       </div>
                    </div>
                  </div>
               </div>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {isAddingClass && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
          <div className="bg-zinc-900 border border-white/5 w-full max-w-lg rounded-[2.5rem] p-10 relative shadow-2xl">
            <button onClick={() => setIsAddingClass(false)} className="absolute top-8 right-8 text-zinc-500 hover:text-white"><X size={24} /></button>
            <h3 className="text-3xl font-black text-white uppercase italic mb-8 tracking-tighter">New <span className="text-orange-500">Class</span></h3>
            <form onSubmit={handleAddClass} className="space-y-6">
              <input type="text" placeholder="Class Name" required className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-orange-500 transition-all font-black uppercase tracking-tight" value={newClass.name} onChange={e => setNewClass({...newClass, name: e.target.value})} />
              <input type="text" placeholder="Operational Time (e.g. 06:00 AM)" required className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-orange-500 transition-all font-black uppercase tracking-tight" value={newClass.time} onChange={e => setNewClass({...newClass, time: e.target.value})} />
              
              <div className="relative">
                <label className="block text-zinc-600 text-[8px] font-black uppercase tracking-[0.4em] mb-4">Class Visual Selection (Gallery)</label>
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-3xl bg-zinc-950 border-2 border-dashed border-zinc-800 flex items-center justify-center overflow-hidden shrink-0 group transition-all hover:border-orange-500/50">
                    {newClass.image ? (
                      <img src={newClass.image} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <Calendar size={24} className="text-zinc-800 group-hover:text-orange-500 transition-colors" />
                    )}
                  </div>
                  <label className="flex-1">
                    <div className="bg-zinc-800 border-2 border-zinc-700 text-zinc-400 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center cursor-pointer hover:bg-zinc-700 hover:text-white transition-all">
                      Select From Gallery
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (res) => setNewClass({...newClass, image: res}))} />
                  </label>
                </div>
              </div>

              <button type="submit" className="w-full bg-orange-600 text-white font-black uppercase py-5 rounded-3xl shadow-2xl shadow-orange-600/30 active:scale-95 transition-all tracking-[0.3em] text-xs">Deploy New Record</button>
            </form>
          </div>
        </div>
      )}

      {editingClass && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
          <div className="bg-zinc-900 border border-white/5 w-full max-w-lg rounded-[3rem] p-10 relative shadow-2xl animate-in zoom-in-95 duration-200">
            <button onClick={() => setEditingClass(null)} className="absolute top-10 right-10 text-zinc-600 hover:text-white transition-colors"><X size={24} /></button>
            <h3 className="text-4xl font-black text-white uppercase italic mb-2 tracking-tighter">EDIT <span className="text-orange-500 italic">RECORD</span></h3>
            <p className="text-zinc-600 text-[8px] font-black uppercase tracking-[0.5em] mb-10">Patching Operating Parameters</p>
            
            <form onSubmit={handleUpdateClass} className="space-y-6">
              <input type="text" placeholder="Class Name" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-primary transition-all font-black uppercase tracking-tight" value={editingClass.name} onChange={e => setEditingClass({...editingClass, name: e.target.value})} />
              <input type="text" placeholder="Time" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-primary transition-all font-black uppercase tracking-tight" value={editingClass.time} onChange={e => setEditingClass({...editingClass, time: e.target.value})} />
              
              <div className="relative">
                <label className="block text-zinc-600 text-[8px] font-black uppercase tracking-[0.4em] mb-4">Update Display Image (Gallery)</label>
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-3xl bg-zinc-950 border-2 border-dashed border-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                    <img src={editingClass.image} className="w-full h-full object-cover" alt="" />
                  </div>
                  <label className="flex-1">
                    <div className="bg-zinc-800 border-2 border-zinc-700 text-zinc-400 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center cursor-pointer hover:bg-zinc-700 hover:text-white transition-all">
                      Choose New Image
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (res) => setEditingClass({...editingClass, image: res}))} />
                  </label>
                </div>
              </div>

              <button type="submit" className="w-full bg-orange-600 text-white font-black uppercase py-5 rounded-3xl shadow-2xl shadow-orange-600/30 active:scale-95 transition-all tracking-[0.3em] text-xs">Update Data Archive</button>
            </form>
          </div>
        </div>
      )}

      {isAddingTrainer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
          <div className="bg-zinc-900 border border-white/5 w-full max-w-lg rounded-[3rem] p-10 relative shadow-2xl animate-in zoom-in-95 duration-200">
            <button onClick={() => setIsAddingTrainer(false)} className="absolute top-10 right-10 text-zinc-500 hover:text-white transition-colors"><X size={24} /></button>
            <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter mb-2">ADD <span className="text-orange-500 italic">STAFF</span></h3>
            <p className="text-zinc-600 text-[8px] font-black uppercase tracking-[0.5em] mb-10">Enlisting New Elite Personnel</p>
            <form onSubmit={handleAddTrainer} className="space-y-4">
              <input type="text" placeholder="Full Name" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-orange-500 font-black uppercase tracking-tight" value={newTrainer.name} onChange={e => setNewTrainer({...newTrainer, name: e.target.value})} required />
              <input type="text" placeholder="Specialization (e.g. Yoga Expert)" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-orange-500 font-black uppercase tracking-tight" value={newTrainer.niche} onChange={e => setNewTrainer({...newTrainer, niche: e.target.value})} required />
              <input type="text" placeholder="Experience (e.g. 5 Years)" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-orange-500 font-black uppercase tracking-tight" value={newTrainer.exp} onChange={e => setNewTrainer({...newTrainer, exp: e.target.value})} required />
              <input type="text" placeholder="Contact Number (WhatsApp)" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-orange-500 font-black uppercase tracking-tight" value={newTrainer.phone} onChange={e => setNewTrainer({...newTrainer, phone: e.target.value})} required />
              
              <div className="relative pt-4">
                <label className="block text-zinc-600 text-[8px] font-black uppercase tracking-[0.4em] mb-4">Trainer Identity Image</label>
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-2xl bg-zinc-950 border-2 border-dashed border-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                    {newTrainer.image ? <img src={newTrainer.image} className="w-full h-full object-cover" alt="" /> : <Users size={20} className="text-zinc-800" />}
                  </div>
                  <label className="flex-1">
                    <div className="bg-zinc-800 border-2 border-zinc-700 text-zinc-400 p-4 rounded-[1.5rem] text-[9px] font-black uppercase tracking-widest text-center cursor-pointer hover:bg-zinc-700 hover:text-white transition-all">Select Profile Image</div>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (res) => setNewTrainer({...newTrainer, image: res}))} />
                  </label>
                </div>
              </div>
              
              <button type="submit" className="w-full bg-orange-600 text-white font-black uppercase py-5 rounded-3xl shadow-2xl shadow-orange-600/30 active:scale-95 transition-all tracking-[0.3em] text-xs mt-6">Authorize Personnel</button>
            </form>
          </div>
        </div>
      )}

      {editingTrainer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
          <div className="bg-zinc-900 border border-white/5 w-full max-w-lg rounded-[3rem] p-10 relative shadow-2xl animate-in zoom-in-95 duration-200">
            <button onClick={() => setEditingTrainer(null)} className="absolute top-10 right-10 text-zinc-500 hover:text-white transition-colors"><X size={24} /></button>
            <h3 className="text-4xl font-black text-white uppercase mb-2 italic tracking-tighter">REVISE <span className="text-orange-500 italic">PROFILE</span></h3>
            <p className="text-zinc-600 text-[8px] font-black uppercase tracking-[0.5em] mb-10">Updating Staff Credentials</p>
            <form onSubmit={handleUpdateTrainer} className="space-y-4">
              <input type="text" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl focus:border-orange-500 outline-none transition-all font-black uppercase tracking-tight" value={editingTrainer.name} onChange={e => setEditingTrainer({...editingTrainer, name: e.target.value})} />
              <input type="text" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl focus:border-orange-500 outline-none transition-all font-black uppercase tracking-tight" value={editingTrainer.niche} onChange={e => setEditingTrainer({...editingTrainer, niche: e.target.value})} />
              <input type="text" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl focus:border-orange-500 outline-none transition-all font-black uppercase tracking-tight" value={editingTrainer.exp} onChange={e => setEditingTrainer({...editingTrainer, exp: e.target.value})} />
              <input type="text" placeholder="Contact Number" className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl focus:border-orange-500 outline-none transition-all font-black uppercase tracking-tight" value={editingTrainer.phone} onChange={e => setEditingTrainer({...editingTrainer, phone: e.target.value})} />
              
              <div className="relative pt-4">
                <label className="block text-zinc-600 text-[8px] font-black uppercase tracking-[0.4em] mb-4">Update Profile Image</label>
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-2xl bg-zinc-950 border-2 border-dashed border-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
                    <img src={editingTrainer.image} className="w-full h-full object-cover" alt="" />
                  </div>
                  <label className="flex-1">
                    <div className="bg-zinc-800 border-2 border-zinc-700 text-zinc-400 p-4 rounded-[1.5rem] text-[9px] font-black uppercase tracking-widest text-center cursor-pointer hover:bg-zinc-700 hover:text-white transition-all">Upload New Image</div>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (res) => setEditingTrainer({...editingTrainer, image: res}))} />
                  </label>
                </div>
              </div>

              <button type="submit" className="w-full bg-orange-600 text-white font-black uppercase py-5 rounded-3xl shadow-2xl shadow-orange-600/30 active:scale-95 transition-all tracking-[0.3em] text-xs mt-6">Save Credentials</button>
            </form>
          </div>
        </div>
      )}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 10px; }
        .bg-noise { background-image: url("https://grainy-gradients.vercel.app/noise.svg"); }
      `}</style>
    </div>
  );
};

export default OwnerDashboard;
