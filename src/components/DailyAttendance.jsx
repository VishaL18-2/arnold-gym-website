import React, { useState } from 'react';
import { Users, Clock, CheckCircle, ArrowLeft, Activity } from 'lucide-react';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const DailyAttendance = ({ users, attendance }) => {
  const navigate = useNavigate();
  const [memberIdInput, setMemberIdInput] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle', 'success', 'error'
  const [lastMember, setLastMember] = useState(null);

  const handleCheckIn = async (user) => {
    const id = `${user.email}_${Date.now()}`;
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    
    // Check if already checked in today to prevent double logging
    const alreadyCheckedIn = attendance.some(a => a.memberEmail === user.email && a.date === dateStr);
    
    if (alreadyCheckedIn) {
      setStatus('error');
      setLastMember({ ...user, message: 'Already Checked-in Today!' });
      return;
    }

    try {
      await setDoc(doc(db, "attendance", id), {
        memberEmail: user.email, 
        memberName: user.name,
        time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
        date: dateStr,
        timestamp: Date.now()
      });
      setStatus('success');
      setLastMember(user);
      setMemberIdInput('');
      
      // Reset status after 5 seconds
      setTimeout(() => {
        setStatus('idle');
        setLastMember(null);
      }, 5000);
    } catch (err) {
      console.error("Check-in failed:", err);
      alert("System Sync Error. Please try again.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && memberIdInput.trim()) {
      const input = memberIdInput.trim().toUpperCase();
      // Handle "AG1", "AG001", or just "1"
      const user = users.find(u => {
        const mId = String(u.memberId).toUpperCase();
        const numericPart = mId.replace('AG', '');
        return mId === input || numericPart === input || `AG${input}` === input;
      });

      if (user) {
        handleCheckIn(user);
      } else {
        setStatus('error');
        setLastMember({ name: input, message: 'Member ID Not Found' });
        setTimeout(() => setStatus('idle'), 3000);
      }
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-orange-600/10 blur-[150px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 blur-[150px] rounded-full animate-pulse-slow" />
      <div className="absolute inset-0 bg-noise opacity-10 pointer-events-none" />

      {/* Back Button */}
      <button 
        onClick={() => navigate('/')}
        className="absolute top-8 left-8 text-zinc-500 hover:text-white flex items-center gap-2 font-black uppercase tracking-[0.2em] text-[10px] transition-all group z-20"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Back to Home
      </button>

      <div className="w-full max-w-2xl z-10">
        <div className="bg-zinc-900/40 rounded-[3rem] border border-zinc-800 p-12 backdrop-blur-sm shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 animate-shimmer opacity-5 pointer-events-none" />
          
          <div className="text-center mb-12">
            <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter mb-4 flex items-center justify-center gap-4">
               <CheckCircle className="text-orange-500 w-10 h-10" /> 
               SYSTEM ACCESS LOGIN
            </h3>
            <p className="text-zinc-600 text-[10px] font-black uppercase tracking-[0.4em]">Scan or Enter Member ID for Daily Session</p>
          </div>

          <div className="relative mb-16">
            <div className={`absolute -inset-1 bg-gradient-to-r ${status === 'success' ? 'from-green-600 to-green-400' : status === 'error' ? 'from-red-600 to-red-400' : 'from-orange-600 to-orange-400'} rounded-[2rem] blur opacity-20 transition-all duration-500`} />
            <input 
              type="text" 
              autoFocus
              placeholder="ENTER MEMBER ID (E.G. AG1) + [ENTER]" 
              className={`relative w-full bg-zinc-950 border ${status === 'success' ? 'border-green-500/50' : status === 'error' ? 'border-red-500/50' : 'border-zinc-800'} text-white p-8 rounded-[1.5rem] outline-none focus:border-orange-500 transition-all font-black uppercase tracking-[0.2em] text-center text-2xl placeholder:text-zinc-800 placeholder:text-xs shadow-inner`}
              value={memberIdInput}
              onChange={(e) => setMemberIdInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          <div className="min-h-[200px] flex flex-col items-center justify-center border-t border-zinc-800/50 pt-12">
            {status === 'idle' && (
              <div className="text-center animate-in fade-in duration-500">
                <Users className="text-zinc-900 mx-auto mb-6" size={60} />
                <p className="text-zinc-600 text-[12px] font-black uppercase tracking-[0.4em]">Awaiting Direct Identity Input</p>
              </div>
            )}

            {status === 'success' && lastMember && (
              <div className="text-center animate-in zoom-in-95 duration-500">
                <div className="w-24 h-24 rounded-3xl bg-green-500/10 border-2 border-green-500/30 flex items-center justify-center mx-auto mb-6 relative">
                  <Activity className="text-green-500 w-12 h-12 animate-pulse" />
                  <div className="absolute -top-2 -right-2 bg-green-500 text-black rounded-full p-1.5 shadow-lg">
                    <CheckCircle size={16} />
                  </div>
                </div>
                <h4 className="text-3xl font-black text-white uppercase italic tracking-tighter mb-2">WELCOME, {lastMember.name}!</h4>
                <p className="text-green-500 text-[10px] font-black uppercase tracking-[0.3em] mb-1">Access Protocol Authorized</p>
                <div className="flex items-center justify-center gap-4 mt-4">
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest bg-zinc-900 px-3 py-1 rounded-lg border border-white/5">ID: {lastMember.memberId}</span>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest bg-zinc-900 px-3 py-1 rounded-lg border border-white/5 flex items-center gap-2"><Clock size={12} /> {new Date().toLocaleTimeString()}</span>
                </div>
              </div>
            )}

            {status === 'error' && lastMember && (
              <div className="text-center animate-in shake duration-500">
                <div className="w-24 h-24 rounded-3xl bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center mx-auto mb-6">
                  <Users className="text-red-500 w-12 h-12" />
                </div>
                <h4 className="text-3xl font-black text-white uppercase italic tracking-tighter mb-2">{lastMember.message}</h4>
                <p className="text-red-500 text-[10px] font-black uppercase tracking-[0.3em]">{lastMember.name || 'INVALID PROTOCOL'}</p>
              </div>
            )}
          </div>
        </div>

        <p className="text-center mt-12 text-zinc-700 text-[8px] font-black uppercase tracking-[0.5em] opacity-50">
          Arnold Gym Enterprise Security System • v1.0.4
        </p>
      </div>
    </div>
  );
};

export default DailyAttendance;
