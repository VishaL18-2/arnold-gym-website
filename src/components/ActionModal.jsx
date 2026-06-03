import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Mail, User, Phone, CreditCard, Calendar, Eye, EyeOff, Activity } from 'lucide-react';

const ActionModal = ({ isOpen, onClose, type, setIsLoggedIn, handleRegister, handleLogin, handleUpdateProfile, handleResetPassword, handleTrialRequest, currentUser, registeredUsers, trainers, attendance, gymSettings }) => {
  const [authMode, setAuthMode] = useState('login'); // 'login', 'register', or 'forgot'
  const [editingProfile, setEditingProfile] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState('');
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);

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
      return d.toLocaleDateString('en-CA'); // YYYY-MM-DD format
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

  const streak = calculateStreak(currentUser?.email);

  const onAuthSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    if (authMode === 'register') {
      const name = e.target.fullName.value;
      const email = e.target.email.value;
      const pass = e.target.password.value;
      const phone = e.target.phone.value;
      if (handleRegister) {
        handleRegister(name, email, pass, phone).then(res => {
          if (res.success) {
            alert(`Account created successfully! \n\nMember ID: ${res.memberId} \nWelcome to Arnold GYM! \n\nPlease check your email for your Member ID.`);
            onClose();
          } else {
            setErrorMsg(res.message);
          }
        });
      }
    } else if (authMode === 'login') {
      const email = e.target.email.value;
      const pass = e.target.password.value;
      if (handleLogin) {
        const res = handleLogin(email, pass);
        if (res.success) {
          onClose();
        } else {
          setErrorMsg(res.message);
        }
      }
    } else if (authMode === 'forgot') {
      const email = e.target.email.value;
      const newPass = e.target.newPassword.value;
      if (handleResetPassword) {
        const res = handleResetPassword(email, newPass);
        if (res.success) {
          setSuccessMsg(res.message);
          setTimeout(() => {
            setAuthMode('login');
            setSuccessMsg('');
          }, 2000);
        } else {
          setErrorMsg(res.message);
        }
      }
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
          onClick={onClose}
        />

        {/* Modal Content */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-zinc-900 border border-zinc-800 p-8 rounded-2xl w-full max-w-lg z-10 shadow-2xl shadow-primary/20 max-h-[90vh] overflow-y-auto"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 p-2 rounded-full transition-colors z-20"
          >
            <X className="w-5 h-5" />
          </button>

          {/* AUTH MODAL (Login / Register) */}
          {type === 'auth' && (
            <div>
              <div className="flex gap-4 mb-8 border-b border-zinc-800 pb-2">
                <button 
                  onClick={() => { setAuthMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
                  className={`text-xl font-black tracking-wide pb-2 transition-colors ${(authMode === 'login' || authMode === 'forgot') ? 'text-primary border-b-2 border-primary' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  LOGIN
                </button>
                <button 
                  onClick={() => { setAuthMode('register'); setErrorMsg(''); setSuccessMsg(''); }}
                  className={`text-xl font-black tracking-wide pb-2 transition-colors ${authMode === 'register' ? 'text-primary border-b-2 border-primary' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  CREATE ACCOUNT
                </button>
              </div>
              
              {errorMsg && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mb-4 text-sm font-medium">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="bg-green-500/10 border border-green-500/50 text-green-500 p-3 rounded-lg mb-4 text-sm font-medium">
                  {successMsg}
                </div>
              )}
              <form className="space-y-4" onSubmit={onAuthSubmit}>
                {authMode === 'register' && (
                  <>
                    <div>
                      <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                        <input type="text" name="fullName" autoComplete="name" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors" placeholder="John Doe" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                        <input type="tel" name="phone" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors" placeholder="+91 9876543210" />
                      </div>
                    </div>
                  </>
                )}
                {(authMode === 'login' || authMode === 'register') && (
                  <>
                    <div>
                      <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">
                        {authMode === 'register' ? 'Email Address' : 'Member ID or Email'}
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                        <input 
                          type="text" 
                          name="email" 
                          autoComplete="username" 
                          required 
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors" 
                          placeholder={authMode === 'register' ? "user@example.com" : "ID (e.g. AG1) or Email"} 
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                        <input 
                          type={showPassword ? "text" : "password"} 
                          name="password" 
                          autoComplete={authMode === 'login' ? "current-password" : "new-password"} 
                          required 
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 pr-11 rounded-lg outline-none transition-colors" 
                          placeholder="••••••••" 
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-primary transition-colors"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    {authMode === 'login' && (
                      <div className="text-right">
                        <button type="button" onClick={() => { setAuthMode('forgot'); setErrorMsg(''); setSuccessMsg(''); }} className="text-primary text-sm hover:underline">Forgot password?</button>
                      </div>
                    )}
                    <button type="submit" className="w-full bg-primary hover:bg-orange-600 text-white font-bold py-4 rounded-xl mt-4 uppercase tracking-widest transition-colors shadow-[0_0_15px_rgba(255,77,0,0.3)]">
                      {authMode === 'login' ? 'Sign In' : 'Register Now'}
                    </button>
                  </>
                )}

                {authMode === 'forgot' && (
                  <>
                    <p className="text-zinc-400 text-sm mb-4">Enter your registered email and a new password to recover your account.</p>
                    <div>
                      <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                        <input type="email" name="email" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors" placeholder="user@example.com" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                        <input 
                          type={showPassword ? "text" : "password"} 
                          name="newPassword" 
                          required 
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 pr-11 rounded-lg outline-none transition-colors" 
                          placeholder="••••••••" 
                        />
                        <button 
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-primary transition-colors"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <button type="submit" className="w-full bg-primary hover:bg-orange-600 text-white font-bold py-4 rounded-xl mt-4 uppercase tracking-widest transition-colors shadow-[0_0_15px_rgba(255,77,0,0.3)]">
                      Reset Password
                    </button>
                    <div className="text-center mt-4">
                      <button type="button" onClick={() => { setAuthMode('login'); setErrorMsg(''); setSuccessMsg(''); }} className="text-zinc-400 text-sm hover:text-white transition-colors">Back to Login</button>
                    </div>
                  </>
                )}
              </form>
            </div>
          )}

          {/* FREE TRIAL MODAL */}
          {type === 'trial' && (
            <div>
              <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-wide">Start <span className="text-primary">Free Trial</span></h3>
              <p className="text-zinc-400 mb-6 font-light">Claim your <span className="text-primary font-bold">7-day free pass</span> to experience Arnold Gym's elite facilities.</p>
              
              <form className="space-y-4" onSubmit={async (e) => { 
                e.preventDefault(); 
                const name = e.target.trialName.value;
                const email = e.target.trialEmail.value;
                const phone = e.target.trialPhone.value;
                
                if (handleTrialRequest) {
                  await handleTrialRequest(name, email, phone);
                }
                
                alert('Your 7-day trial pass has been registered! Visit the gym to activate.'); 
                onClose(); 
              }}>
                <div>
                  <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <input type="text" name="trialName" autoComplete="name" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors" placeholder="John Doe" />
                  </div>
                </div>
                <div>
                  <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <input type="email" name="trialEmail" autoComplete="email" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors" placeholder="john@example.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <input type="tel" name="trialPhone" autoComplete="tel" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors" placeholder="+91 9876543210" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-white text-black hover:bg-zinc-200 font-bold py-4 rounded-xl mt-4 uppercase tracking-widest transition-colors shadow-lg">
                  Claim 7-Day Pass
                </button>
              </form>
            </div>
          )}

          {/* BOOK CLASS MODAL */}
          {type === 'book' && (
            <div>
              <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-wide">Book A <span className="text-primary">Class</span></h3>
              <p className="text-zinc-400 mb-6 font-light">Reserve your spot in our premium group sessions.</p>
              
              <form className="space-y-4" onSubmit={(e) => { 
                e.preventDefault(); 
                if (!currentUser) {
                  alert('Please login first to book a class.');
                  onClose();
                  return;
                }
                const classSelect = e.target.classSelect;
                const className = classSelect.options[classSelect.selectedIndex].text;
                const bookDate = e.target.bookDate.value;
                const newClass = { id: Date.now(), name: className, date: bookDate };
                
                if (handleUpdateProfile) {
                  handleUpdateProfile({
                    bookedClasses: [...(currentUser.bookedClasses || []), newClass]
                  });
                }
                alert('Class booked successfully!'); 
                onClose(); 
              }}>
                <div>
                  <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Select Class</label>
                  <select name="classSelect" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 rounded-lg outline-none transition-colors appearance-none">
                    <option value="" disabled selected>Choose a class</option>
                    <option value="strength">Strength & Conditioning</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Preferred Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <input type="date" name="bookDate" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors [color-scheme:dark]" />
                  </div>
                </div>
                <div>
                  <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Your Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <input type="text" name="userName" autoComplete="name" defaultValue={currentUser?.name || ''} required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors" placeholder="Full Name" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-primary hover:bg-orange-600 text-white font-bold py-4 rounded-xl mt-4 uppercase tracking-widest transition-colors shadow-[0_0_15px_rgba(255,77,0,0.3)]">
                  Confirm Booking
                </button>
              </form>
            </div>
          )}

          {/* SUBSCRIBE MODAL */}
          {type === 'subscribe' && (
            <div>
              <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-wide">Upgrade <span className="text-primary">Plan</span></h3>
              <p className="text-zinc-400 mb-6 font-light">Confirm your membership and complete the payment.</p>
              
              <form className="space-y-4" onSubmit={(e) => { 
                e.preventDefault(); 
                if (!currentUser) {
                  alert('Please login first to subscribe.');
                  onClose();
                  return;
                }
                const nameStr = e.target.subscriberName.value;
                const planSelect = e.target.planSelect;
                const planName = planSelect.options[planSelect.selectedIndex].text.split(' - ')[0];
                
                const date = new Date();
                date.setFullYear(date.getFullYear() + 1);
                const endStr = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

                if (handleUpdateProfile) {
                  handleUpdateProfile({
                    planRequest: { 
                      name: planName, 
                      requestedAt: new Date().toLocaleDateString(), 
                      status: 'PENDING',
                      method: paymentMethod // 'upi' or 'cash'
                    }
                  });
                }
                alert(`Security Protocol Initiated! Your request for "${planName}" has been sent to the Owner. Plan will activate upon manual verification.`); 
                onClose(); 
              }}>
                <div>
                  <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Subscriber Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <input type="text" name="subscriberName" autoComplete="name" defaultValue={currentUser?.name || ''} required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 pl-11 rounded-lg outline-none transition-colors" placeholder="Full Name" />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Select Plan</label>
                  <select name="planSelect" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 rounded-lg outline-none transition-colors appearance-none cursor-pointer">
                    <option value="basic">Basic Membership - ₹600/mo</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-zinc-400 text-sm font-medium mb-3 uppercase tracking-wider">Payment Method</label>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button type="button" onClick={() => setPaymentMethod('upi')} className={`py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-colors flex flex-col items-center justify-center gap-2 ${paymentMethod === 'upi' ? 'bg-primary text-white border-2 border-primary' : 'bg-zinc-950 text-zinc-500 border border-zinc-800 hover:border-zinc-700'}`}>
                      UPI QR
                    </button>
                    <button type="button" onClick={() => setPaymentMethod('cash')} className={`py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-colors flex flex-col items-center justify-center gap-2 ${paymentMethod === 'cash' ? 'bg-primary text-white border-2 border-primary' : 'bg-zinc-950 text-zinc-500 border border-zinc-800 hover:border-zinc-700'}`}>
                      Cash
                    </button>
                  </div>

                  {/* Dynamic Payment Content */}
                  <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl min-h-[160px] flex flex-col justify-center">
                    {paymentMethod === 'upi' && (
                      <div className="flex flex-col items-center text-center">
                        <div className="bg-white p-2 rounded-lg mb-3">
                          <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=upi://pay?pa=gym@upi&pn=ArnoldGym" alt="UPI QR Code" className="w-24 h-24" />
                        </div>
                        <p className="text-zinc-400 text-sm">Scan with any UPI app to pay</p>
                      </div>
                    )}

                    {paymentMethod === 'cash' && (
                      <div className="text-center px-4">
                        <div className="text-4xl mb-3">💵</div>
                        <p className="text-zinc-300 font-medium">Pay at the reception</p>
                        <p className="text-zinc-500 text-sm mt-1">Please bring cash to the gym within 24 hours to activate your plan.</p>
                      </div>
                    )}
                  </div>
                </div>

                <button type="submit" className="w-full bg-primary hover:bg-orange-600 text-white font-bold py-4 rounded-xl mt-4 uppercase tracking-widest transition-colors shadow-[0_0_15px_rgba(255,77,0,0.3)]">
                  {paymentMethod === 'cash' ? 'Confirm Subscription' : 'Pay & Subscribe'}
                </button>
              </form>
            </div>
          )}

          {/* VIDEO & SCHEDULE MODALS */}
          {type === 'video' && (
            <div className="w-full">
              <h3 className="text-2xl font-black text-white mb-6 uppercase tracking-wide border-b border-zinc-800 pb-4">Gym Tour <span className="text-primary">&</span> Workout</h3>
              <div className="aspect-video bg-zinc-950 rounded-xl overflow-hidden border border-zinc-800 relative">
                 <iframe 
                  className="w-full h-full"
                  src={gymSettings?.tourVideoUrl || "https://www.youtube.com/embed/eaRQF-7trhk"} 
                  title="Gym Motivation Video" 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}

          {type === 'schedule' && (
            <div>
              <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-wide">Class <span className="text-primary">Schedule</span></h3>
              <p className="text-zinc-400 mb-6 font-light">Find the perfect time to sweat it out.</p>
              
              <div className="space-y-3">
                {[
                  { class: "Strength & Cond.", time: "06:00 AM", days: "Mon, Wed, Fri" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-zinc-950 border border-zinc-800 rounded-xl hover:border-primary/50 transition-colors">
                    <div>
                      <h4 className="text-white font-bold">{item.class}</h4>
                      <p className="text-primary text-sm uppercase tracking-wider font-semibold">{item.time}</p>
                    </div>
                    <div className="text-zinc-500 text-sm font-medium">{item.days}</div>
                  </div>
                ))}
              </div>
              <button onClick={onClose} className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-xl mt-6 uppercase tracking-widest transition-colors">
                Close Schedule
              </button>
            </div>
          )}

          {type === 'trainers' && (
            <div>
              <h3 className="text-3xl font-black text-white mb-2 uppercase tracking-wide">Our Elite <span className="text-primary">Trainers</span></h3>
              <p className="text-zinc-400 mb-8 font-light italic">Directly connect with our experts via WhatsApp.</p>
              
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {(trainers && trainers.length > 0 ? trainers : [
                  { name: "Vikram Singh", niche: "Muscle Building & Pro Powerlifting", exp: "10+ Years", phone: "9876543210" },
                  { name: "Karan Malhotra", niche: "HIIT & Fat Loss Specialist", exp: "7+ Years", phone: "9876543210" },
                  { name: "Anjali Sharma", niche: "Yoga & Holistic Wellness", exp: "8+ Years", phone: "9876543210" }
                ]).map((trainer, i) => (
                  <div key={i} className="bg-zinc-950 border border-zinc-800 p-5 rounded-2xl flex items-center justify-between group hover:border-primary/50 transition-all relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-primary/5 blur-2xl rounded-full" />
                    <div className="flex items-center gap-4 relative z-10">
                      <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center text-primary font-bold text-2xl border border-zinc-800 shadow-inner overflow-hidden">
                        {trainer.image ? <img src={trainer.image} className="w-full h-full object-cover" /> : trainer.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-white font-black uppercase italic tracking-tighter group-hover:text-primary transition-colors text-lg">{trainer.name}</h4>
                        <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest">{trainer.niche}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="bg-orange-500/10 text-orange-500 text-[8px] font-black px-2 py-0.5 rounded border border-orange-500/20">{trainer.exp} EXP.</span>
                          <span className="bg-zinc-800 text-zinc-400 text-[8px] font-black px-2 py-0.5 rounded border border-zinc-700 flex items-center gap-1">
                            <Phone size={8} /> {trainer.phone || "9876543210"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button 
                        onClick={() => {
                          const msg = encodeURIComponent(`Hello ${trainer.name}, I found your profile on Arnold Gym. I'm interested in training with you!`);
                          window.open(`https://wa.me/91${trainer.phone}?text=${msg}`, '_blank');
                        }}
                        className="bg-green-600 hover:bg-green-500 text-white p-3 rounded-xl transition-all shadow-lg active:scale-95 group/wa"
                        title="WhatsApp Contact"
                      >
                         <svg className="w-5 h-5 group-hover/wa:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.432h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                      </button>
                      <a 
                        href={`tel:${trainer.phone || "9876543210"}`}
                        className="bg-orange-600 hover:bg-orange-500 text-white p-3 rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center group/tel"
                        title="Voice Call"
                      >
                         <Phone size={18} className="group-hover/tel:scale-110 transition-transform" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={onClose} className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-black uppercase py-4 rounded-xl mt-6 tracking-widest transition-colors text-xs">
                Back to Site
              </button>
            </div>
          )}

          {/* ADMIN DASHBOARD MODAL */}
          {type === 'admin' && (
            <div className="max-w-4xl w-full">
              {!isAdminAuthenticated ? (
                <div className="max-w-sm mx-auto p-4">
                  <div className="text-center mb-8">
                    <Lock className="w-12 h-12 text-primary mx-auto mb-4" />
                    <h3 className="text-2xl font-black text-white uppercase tracking-wider">Owner <span className="text-primary">Portal</span> Login</h3>
                    <p className="text-zinc-500 text-sm font-light mt-2">Restricted Area. Authorized Access Only.</p>
                  </div>
                  
                  {adminAuthError && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mb-6 text-xs text-center font-bold">
                      {adminAuthError}
                    </div>
                  )}

                  <form className="space-y-4" onSubmit={(e) => {
                    e.preventDefault();
                    const email = e.target.adminEmail.value;
                    const pass = e.target.adminPass.value;
                    
                    if (email === 'admin@arnoldgym.com' && pass === '12345') {
                      setIsAdminAuthenticated(true);
                      setAdminAuthError('');
                    } else {
                      setAdminAuthError('Invalid Admin Credentials!');
                    }
                  }}>
                    <div>
                      <label className="block text-zinc-400 text-[10px] uppercase font-bold tracking-widest mb-1">Admin Email</label>
                    <input type="email" name="adminEmail" autoComplete="email" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 rounded-xl outline-none transition-all" placeholder="admin@arnoldgym.com" />
                    </div>
                    <div>
                      <label className="block text-zinc-400 text-[10px] uppercase font-bold tracking-widest mb-1">Pass Code</label>
                      <input type="password" name="adminPass" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 rounded-xl outline-none transition-all" placeholder="••••••••" />
                    </div>
                    <button type="submit" className="w-full bg-primary hover:bg-orange-600 text-white font-black py-4 rounded-xl mt-4 uppercase tracking-widest transition-all shadow-xl active:scale-95">
                      Verify & Enter
                    </button>
                    <button type="button" onClick={onClose} className="w-full text-zinc-600 hover:text-zinc-400 text-[10px] uppercase font-bold mt-4 tracking-widest transition-colors">
                      Cancel
                    </button>
                  </form>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-8 border-b border-zinc-800 pb-4">
                    <div>
                      <h3 className="text-3xl font-black text-white uppercase tracking-tight">Owner <span className="text-primary">Dashboard</span></h3>
                      <p className="text-zinc-500 font-light text-sm">Review all gym members and their active bookings.</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="bg-primary/10 border border-primary/20 p-2 px-4 rounded-lg">
                        <span className="text-primary font-bold text-xl">{registeredUsers?.length || 0}</span>
                        <span className="text-zinc-500 text-[10px] uppercase font-bold ml-2">Total Members</span>
                      </div>
                      <button onClick={() => setIsAdminAuthenticated(false)} className="text-[10px] uppercase font-black text-zinc-500 hover:text-white transition-colors tracking-widest border border-zinc-800 p-2 rounded-lg">
                        Lock
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-zinc-500 text-[10px] uppercase tracking-widest border-b border-zinc-800">
                          <th className="pb-4 pt-2 font-black">User</th>
                          <th className="pb-4 pt-2 font-black">Membership</th>
                          <th className="pb-4 pt-2 font-black">Classes</th>
                          <th className="pb-4 pt-2 font-black">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/50">
                        {(!registeredUsers || registeredUsers.length === 0) ? (
                          <tr>
                            <td colSpan="4" className="py-8 text-center text-zinc-600 font-light italic">No registered members yet.</td>
                          </tr>
                        ) : (
                          registeredUsers.map((user, idx) => (
                            <tr key={idx} className="group hover:bg-zinc-800/20 transition-colors">
                              <td className="py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-primary border border-zinc-700">
                                    {user.name.charAt(0)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-white group-hover:text-primary transition-colors">{user.name}</p>
                                    <p className="text-[10px] text-zinc-500">{user.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4">
                                {user.activePlan ? (
                                  <span className="bg-primary/20 text-primary text-[10px] font-black uppercase px-2 py-1 rounded border border-primary/30">
                                    {user.activePlan.name}
                                  </span>
                                ) : (
                                  <span className="text-zinc-600 text-[10px] uppercase font-bold">Unsubscribed</span>
                                )}
                              </td>
                              <td className="py-2">
                                 <div className="flex flex-col gap-1">
                                    {(user.bookedClasses && user.bookedClasses.length > 0) ? (
                                      user.bookedClasses.slice(0, 2).map((c, i) => (
                                        <span key={i} className="text-[9px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded border border-zinc-700 w-fit">
                                          {c.name}
                                        </span>
                                      ))
                                    ) : (
                                      <span className="text-zinc-700 text-[9px] font-medium">— None —</span>
                                    )}
                                 </div>
                              </td>
                              <td className="py-4">
                                 <button onClick={() => {
                                    const txId = prompt("Enter Transaction ID for this member:");
                                    if (txId && handleUpdateProfile) {
                                      handleUpdateProfile({ lastTransactionId: txId });
                                    }
                                 }} className="text-zinc-400 hover:text-white transition-colors border border-zinc-700 hover:border-zinc-500 p-1.5 rounded-lg text-[9px] font-bold uppercase tracking-tighter">
                                   Update Plan
                                 </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-8 border-t border-zinc-800 mt-6 text-center">
                     <button onClick={onClose} className="px-10 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl uppercase tracking-widest transition-colors text-sm shadow-xl">
                        Exit Dashboard
                     </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* USER DASHBOARD MODAL */}
          {type === 'dashboard' && (
            <div className="animate-in fade-in slide-in-from-bottom-5 duration-200">
              {successMsg && (
                <div className="bg-green-500/10 border border-green-500/50 text-green-500 p-3 rounded-xl mb-6 text-xs font-bold text-center uppercase tracking-tight">
                  {successMsg}
                </div>
              )}
              
              <div className="flex flex-col md:flex-row items-center gap-6 border-b border-zinc-800 pb-8 mb-8">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-orange-600 to-orange-400 rounded-full blur opacity-25 group-hover:opacity-50 transition-all duration-700" />
                  {currentUser?.photo ? (
                    <img src={currentUser.photo} className="relative w-24 h-24 rounded-full object-cover border-2 border-zinc-800" alt="" />
                  ) : (
                    <div className="relative w-24 h-24 bg-zinc-950 border-2 border-zinc-800 rounded-full flex items-center justify-center text-3xl font-black text-orange-500 italic">
                      {currentUser?.name?.charAt(0)}
                    </div>
                  )}
                </div>
                
                <div className="flex-1 text-center md:text-left">
                  <div className="flex flex-col md:flex-row items-center gap-3">
                    <h3 className="text-3xl font-black text-white px-2 italic uppercase tracking-tighter">{currentUser?.name}</h3>
                    <span className="bg-orange-600 text-white text-[8px] font-black uppercase px-3 py-1 rounded-full shadow-lg shadow-orange-600/20 tracking-widest">MEMBER ID: {currentUser?.memberId}</span>
                  </div>
                  <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-2 px-2 flex items-center justify-center md:justify-start gap-2 italic">
                    <Calendar size={12} className="text-orange-500" /> Member Since {currentUser?.joiningDate || 'N/A'}
                  </p>
                </div>

                {!editingProfile && (
                  <button onClick={() => setEditingProfile(true)} className="bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Edit Identity</button>
                )}
              </div>

              {/* DASHBOARD TABS */}
              <div className="flex border-b border-zinc-800 mb-8 overflow-x-auto no-scrollbar">
                {['overview', 'training', 'diet'].map(tab => (
                  <button 
                    key={tab} 
                    onClick={() => setAuthMode(tab)}
                    className={`px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap transition-all relative ${
                      (authMode === tab || (!authMode && tab === 'overview')) ? 'text-orange-500' : 'text-zinc-600 hover:text-white'
                    }`}
                  >
                    {tab === 'overview' && 'Account Central'}
                    {tab === 'training' && 'War Routine'}
                    {tab === 'diet' && 'Fuel Protocol'}
                    {(authMode === tab || (!authMode && tab === 'overview')) && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-orange-500" />}
                  </button>
                ))}
              </div>

              {(authMode === 'overview' || !authMode) && !editingProfile && (
                <div className="space-y-8 animate-in fade-in duration-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-zinc-950 border border-zinc-800 p-6 rounded-3xl relative overflow-hidden group">
                       <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl group-hover:bg-orange-500/10 transition-all" />
                       <p className="text-zinc-600 text-[8px] font-black uppercase tracking-widest mb-4 italic">Active Protocol</p>
                       {currentUser?.activePlan ? (
                          <>
                             <h4 className="text-xl font-black text-white italic tracking-tighter uppercase mb-2">{currentUser.activePlan.name}</h4>
                             <p className="text-zinc-500 text-[10px] font-bold uppercase">Expires On: {currentUser.expiryDate || 'N/A'}</p>
                          </>
                       ) : currentUser?.planRequest?.status === 'PENDING' ? (
                          <div className="animate-pulse">
                             <h4 className="text-xl font-black text-orange-500 italic tracking-tighter uppercase mb-1">{currentUser.planRequest.name}</h4>
                             <span className="bg-orange-500/10 text-orange-500 text-[8px] font-black uppercase px-2 py-0.5 rounded border border-orange-500/20">Awaiting Owner Verification</span>
                          </div>
                       ) : (
                          <h4 className="text-xl font-black text-zinc-700 italic tracking-tighter uppercase">Unsubscribed</h4>
                       )}
                    </div>
                    <div className="bg-zinc-950 border border-zinc-800 p-6 rounded-3xl relative overflow-hidden group">
                       <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all" />
                       <p className="text-zinc-600 text-[8px] font-black uppercase tracking-widest mb-4 italic">Status Verification</p>
                       <div className="flex items-center gap-3">
                         <div className={`w-3 h-3 rounded-full animate-pulse ${currentUser?.paymentStatus === 'PAID' ? 'bg-green-500' : 'bg-red-500'}`} />
                         <h4 className={`text-xl font-black italic tracking-tighter uppercase ${currentUser?.paymentStatus === 'PAID' ? 'text-green-500' : 'text-red-500'}`}>{currentUser?.paymentStatus || 'DUE'}</h4>
                       </div>
                    </div>
                  </div>
                  
                  <div>
                    <h5 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600 mb-6 px-1">Upcoming Missions</h5>
                    {(currentUser?.bookedClasses && currentUser.bookedClasses.length > 0) ? (
                      <div className="space-y-3">
                        {currentUser.bookedClasses.map(cl => (
                          <div key={cl.id} className="bg-zinc-950 border border-zinc-800 p-5 rounded-2xl flex items-center justify-between group hover:border-orange-500/30 transition-all">
                             <div><h4 className="text-sm font-black text-white uppercase italic tracking-widest mb-1">{cl.name}</h4><p className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase">{cl.date}</p></div>
                             <button className="text-[8px] font-black uppercase tracking-widest text-zinc-700 hover:text-red-500 transition-colors">Abort Mission</button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center border-2 border-dashed border-zinc-800 rounded-3xl group hover:border-orange-500/10 transition-all">
                         <p className="text-zinc-700 text-[10px] font-black uppercase tracking-[0.3em]">No Classes Enlisted</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {authMode === 'training' && (
                <div className="space-y-6 animate-in slide-in-from-right-5 duration-200">
                  <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-orange-500/20 p-8 rounded-[2.5rem] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-orange-600/10 blur-[100px] rounded-full" />
                    <h4 className="text-3xl font-black text-white uppercase italic italic tracking-tighter mb-2">SHATTER THE <span className="text-orange-500 italic block mt-1">LIMITS PROTOCOL</span></h4>
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.5em] mb-8">Elite Strength & Powerlifting Cycle</p>
                    
                    <div className="grid gap-4">
                      {[
                        { day: 'Mon', target: 'Chest & Heavy Triceps', ex: 'Bench Press, Weighted Dips' },
                        { day: 'Tue', target: 'Back & Deadlifts', ex: 'Pull Ups, Sumo DL' },
                        { day: 'Wed', target: 'Legs & Quads', ex: 'Barbell Squats, Leg Press' },
                        { day: 'Thu', target: 'Shoulders & Press', ex: 'OHP, Lateral Raises' },
                        { day: 'Fri', target: 'Pull day & Biceps', ex: 'Hammer Curls, Rows' },
                        { day: 'Sat', target: 'Explosive Power', ex: 'Olympic Lifts / Cardio' },
                      ].map(d => (
                        <div key={d.day} className="bg-black/40 border border-zinc-800 p-4 rounded-2xl flex justify-between items-center group-hover:border-white/5 transition-all">
                          <div className="flex items-center gap-4">
                             <span className="text-orange-500 font-black text-xs uppercase italic min-w-[40px]">{d.day}</span>
                             <div className="w-px h-8 bg-zinc-800" />
                             <div><h5 className="text-white font-black text-xs uppercase tracking-tight italic">{d.target}</h5><p className="text-zinc-600 text-[9px] font-black uppercase tracking-widest">{d.ex}</p></div>
                          </div>
                          <button className="w-6 h-6 rounded-full border border-zinc-800 flex items-center justify-center text-zinc-800 group-hover:text-orange-500 group-hover:border-orange-500 transition-all"><Activity size={12} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {authMode === 'diet' && (
                <div className="space-y-6 animate-in slide-in-from-right-5 duration-200">
                   <div className="bg-zinc-950 border border-zinc-800 p-8 rounded-[2.5rem] relative overflow-hidden">
                      <div className="flex items-center justify-between mb-10">
                         <div>
                            <h4 className="text-3xl font-black text-white uppercase italic tracking-tighter mb-1">FUEL THE <span className="text-orange-500">MACHINE</span></h4>
                            <p className="text-zinc-600 text-[8px] font-black uppercase tracking-[0.4em]">Elite Metabolic Optimization Plan</p>
                         </div>
                         <div className="text-right">
                            <p className="text-zinc-700 text-[9px] font-black uppercase mb-1">PROTEIN TARGET</p>
                            <p className="text-orange-500 text-2xl font-black italic tracking-tighter uppercase">2.2G / KG</p>
                         </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { meal: 'Meal 1: Breakfast', desc: '6 Egg Whites, 100g Oats, Berries', icons: '🍳' },
                          { meal: 'Meal 2: Pre-Workout', desc: 'Chicken Breast (200g), Rice, Broccoli', icons: '🍚' },
                          { meal: 'Meal 3: Intra-Work', desc: 'EAA, Cyclic Dextrin, Glutamine', icons: '⚡' },
                          { meal: 'Meal 4: Post-Workout', desc: 'Whey Isolate (2 Scoops), 2 Bananas', icons: '🥤' },
                          { meal: 'Meal 5: Dinner', desc: 'Grilled Fish / Lean Beef, Salad', icons: '🐟' },
                          { meal: 'Meal 6: Night Casein', desc: 'Peanut Butter, Micellar Casein', icons: '🥜' },
                        ].map((m, idx) => (
                           <div key={idx} className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-3xl hover:border-orange-500/20 transition-all group">
                              <div className="flex items-center gap-3 mb-2">
                                 <span className="text-xl">{m.icons}</span>
                                 <h5 className="text-white font-black uppercase italic tracking-tighter text-sm">{m.meal}</h5>
                              </div>
                              <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">{m.desc}</p>
                           </div>
                        ))}
                      </div>
                   </div>
                </div>
              )}

               {editingProfile ? (
                 <form className="space-y-4 mb-6" onSubmit={(e) => {
                   e.preventDefault();
                   if (handleUpdateProfile) {
                     handleUpdateProfile({
                       name: e.target.newName.value,
                       photo: selectedPhoto !== null ? (selectedPhoto === '' ? null : selectedPhoto) : currentUser?.photo
                     });
                   }
                   setEditingProfile(false);
                   setSelectedPhoto(null);
                 }}>
                   
                   <div className="flex flex-col items-center gap-6 mb-10 pt-4">
                      {streak > 0 && (
                        <div className="bg-orange-600/10 border border-orange-500/30 px-6 py-2 rounded-2xl flex items-center gap-3 animate-bounce shadow-2xl shadow-orange-500/10">
                           <span className="text-xl">🔥</span>
                           <div className="text-left">
                              <p className="text-[8px] font-black text-orange-500 uppercase tracking-[0.3em] leading-none mb-1">Elite Consensus</p>
                              <p className="text-white font-black text-xs uppercase tracking-tighter italic">{streak} DAY STREAK ACHIEVED</p>
                           </div>
                        </div>
                      )}
                      <div className="relative group">
                        <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-primary bg-zinc-800 flex items-center justify-center shadow-[0_0_15px_rgba(255,77,0,0.2)]">
                          {(selectedPhoto !== null ? selectedPhoto : currentUser?.photo) ? (
                            <img src={selectedPhoto !== null ? selectedPhoto : currentUser?.photo} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-10 h-10 text-zinc-500" />
                          )}
                        </div>
                      </div>
                     <div className="flex gap-2">
                       <label className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-lg transition-colors border border-zinc-700 shadow-sm text-center flex items-center justify-center">
                         Upload
                         <input 
                           type="file" 
                           accept="image/*" 
                           className="hidden" 
                           onChange={(e) => {
                             const file = e.target.files[0];
                             if (file) {
                               const reader = new FileReader();
                               reader.onload = (event) => setSelectedPhoto(event.target.result);
                               reader.readAsDataURL(file);
                             }
                           }} 
                         />
                       </label>
                       {(selectedPhoto !== null ? selectedPhoto : currentUser?.photo) && (
                         <button 
                           type="button" 
                           onClick={() => setSelectedPhoto('')} 
                           className="bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-lg transition-colors flex items-center justify-center"
                         >
                           Remove
                         </button>
                       )}
                     </div>
                   </div>

                   <div>
                     <label className="block text-zinc-400 text-sm font-medium mb-1 uppercase tracking-wider">Full Name</label>
                     <input type="text" name="newName" autoComplete="name" defaultValue={currentUser?.name} required className="w-full bg-zinc-950 border border-zinc-800 focus:border-primary text-white p-3 rounded-lg outline-none transition-colors" />
                   </div>
                   
                   <div className="flex gap-4 mt-6">
                     <button type="button" onClick={() => { setEditingProfile(false); setSelectedPhoto(null); }} className="flex-1 bg-zinc-800 text-white font-bold py-3 rounded-xl uppercase tracking-widest transition-colors shadow-md">Cancel</button>
                     <button type="submit" className="flex-1 bg-primary hover:bg-orange-600 text-white font-bold py-3 rounded-xl uppercase tracking-widest transition-colors shadow-[0_0_15px_rgba(255,77,0,0.3)]">Save</button>
                   </div>
                 </form>
              ) : (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-zinc-500 uppercase tracking-widest text-xs font-bold">Current Plan</h4>
                      {currentUser?.activePlan && (
                        !isConfirmingCancel ? (
                          <button 
                            onClick={() => setIsConfirmingCancel(true)}
                            className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-lg transition-all active:scale-95 animate-pulse"
                          >
                            Cancel Plan
                          </button>
                        ) : (
                          <div className="flex gap-2">
                             <button 
                              onClick={() => {
                                handleUpdateProfile({ activePlan: null });
                                setIsConfirmingCancel(false);
                                setSuccessMsg('Membership successfully cancelled!');
                                setTimeout(() => setSuccessMsg(''), 3000);
                              }}
                              className="bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-lg transition-all shadow-lg"
                            >
                              Confirm
                            </button>
                            <button 
                              onClick={() => setIsConfirmingCancel(false)}
                              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-lg transition-all"
                            >
                              Back
                            </button>
                          </div>
                        )
                      )}
                    </div>
                    {currentUser?.activePlan ? (
                      <div className="bg-zinc-950 border border-primary/30 p-4 rounded-xl flex items-center justify-between shadow-[0_0_15px_rgba(255,77,0,0.1)]">
                        <div>
                          <span className="text-white font-black uppercase text-lg">{currentUser.activePlan.name}</span>
                          <p className="text-zinc-400 text-sm">Active ending {currentUser.activePlan.endDate}</p>
                        </div>
                        <span className="bg-primary/20 text-primary uppercase text-xs font-bold px-3 py-1 rounded-full border border-primary/50">
                          Active
                        </span>
                      </div>
                    ) : (
                      <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center justify-between">
                        <div>
                          <span className="text-zinc-400 font-bold uppercase text-lg block">No Active Plan</span>
                          <p className="text-zinc-500 text-sm">Select a plan from the pricing section.</p>
                        </div>
                        <button 
                          onClick={() => {
                            onClose();
                            document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="bg-zinc-800 hover:bg-zinc-700 text-white uppercase text-xs font-bold px-4 py-2 rounded-lg transition-colors border border-zinc-700 shadow-sm"
                        >
                          View Plans
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-zinc-500 uppercase tracking-widest text-xs font-bold mb-3">Upcoming Classes</h4>
                    <div className="space-y-2">
                      {(!currentUser?.bookedClasses || currentUser.bookedClasses.length === 0) ? (
                        <p className="text-zinc-500 text-sm">No upcoming classes booked.</p>
                      ) : (
                        currentUser.bookedClasses.map((cl) => (
                          <div key={cl.id} className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex items-center justify-between">
                            <div>
                              <span className="text-white font-bold block">{cl.name}</span>
                              <span className="text-zinc-400 text-xs">{new Date(cl.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                            </div>
                            <button 
                              onClick={() => {
                                if (handleUpdateProfile) {
                                  handleUpdateProfile({
                                    bookedClasses: currentUser.bookedClasses.filter(c => c.id !== cl.id)
                                  });
                                  alert(`Class "${cl.name}" cancelled successfully!`);
                                }
                              }}
                              className="text-zinc-500 hover:text-red-500 text-sm font-medium transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-800 flex gap-4">
                    <button onClick={() => setEditingProfile(true)} className="flex-1 bg-zinc-800 border border-zinc-700 text-white p-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-700 transition-all shadow-inner">Edit Protocol</button>
                    {currentUser?.activePlan && (
                      <button onClick={() => setShowReceipt(true)} className="flex-1 bg-orange-600/10 border border-orange-500/30 text-orange-500 p-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-500 hover:text-white transition-all shadow-inner flex items-center justify-center gap-2">
                        <CreditCard size={12} /> Get Receipt
                      </button>
                    )}
                    <button 
                      onClick={() => { if (setIsLoggedIn) setIsLoggedIn(false); onClose(); }}
                      className="flex-1 border border-zinc-700 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500 text-zinc-400 font-bold py-3 rounded-xl uppercase tracking-widest transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
          {showReceipt && currentUser?.activePlan && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
               <div className="bg-white text-zinc-900 w-full max-w-sm rounded-none p-10 relative font-serif shadow-2xl overflow-hidden border-8 border-double border-zinc-200">
                  {/* Digital Signature Overlay */}
                  <div className="absolute -right-16 -top-16 w-64 h-64 border-[40px] border-zinc-50/50 rounded-full rotate-45 pointer-events-none" />
                  
                  <button onClick={() => setShowReceipt(false)} className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-900 transition-colors hidden-print no-print"><X size={20} /></button>
                  
                  <div className="text-center mb-8 pb-8 border-b-2 border-dashed border-zinc-200 relative">
                     <h2 className="text-3xl font-black italic tracking-tighter uppercase mb-1">ARNOLD <span className="text-orange-600">GYM</span></h2>
                     <p className="text-[9px] font-bold tracking-[0.4em] text-zinc-400 uppercase">Premium Strength Division</p>
                  </div>

                  <div className="space-y-4 mb-10 text-xs">
                     <div className="flex justify-between border-b border-zinc-100 pb-2">
                        <span className="font-bold uppercase tracking-widest text-[8px] text-zinc-400">Transaction ID</span>
                        <span className="font-black text-zinc-900 uppercase italic tracking-tighter">{currentUser?.lastTransactionId || `PAY_${Date.now()}`}</span>
                     </div>
                     <div className="flex justify-between border-b border-zinc-100 pb-2">
                        <span className="font-bold uppercase tracking-widest text-[8px] text-zinc-400">Date issued</span>
                        <span className="font-black text-zinc-900">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                     </div>
                     <div className="flex justify-between border-b border-zinc-100 pb-2 pt-4">
                        <span className="font-bold uppercase tracking-widest text-[8px] text-zinc-400">Subscriber</span>
                        <span className="font-black text-zinc-900 uppercase italic">{currentUser?.name}</span>
                     </div>
                     <div className="flex justify-between border-b border-zinc-100 pb-2">
                        <span className="font-bold uppercase tracking-widest text-[8px] text-zinc-400">Membership</span>
                        <span className="font-black text-orange-600 uppercase italic">{currentUser?.activePlan?.name}</span>
                     </div>
                     <div className="flex justify-between border-b border-zinc-100 pb-2 pt-8">
                        <span className="font-bold uppercase tracking-widest text-[8px] text-zinc-400 text-lg">Amount</span>
                        <span className="text-3xl font-black text-zinc-950 italic tracking-tighter uppercase">₹{currentUser?.activePlan?.name?.includes('PRO') ? '1200' : '600'}</span>
                     </div>
                  </div>

                  <div className="bg-zinc-50 p-4 rounded-xl mb-10 border border-zinc-100 text-[9px] font-medium leading-relaxed italic text-zinc-500">
                     Official Protocol Acknowledgement: This digital ledger serves as valid proof of premium access to Arnold Gym facilities. All funds are strictly non-refundable as per the iron law of the gym.
                  </div>

                  <div className="flex gap-3 no-print">
                     <button onClick={() => window.print()} className="flex-1 bg-zinc-900 text-white font-black py-4 rounded-xl uppercase tracking-widest text-[10px] hover:bg-orange-600 transition-all shadow-xl shadow-zinc-900/20 active:scale-95">Download PDF</button>
                     <button onClick={() => setShowReceipt(false)} className="flex-1 bg-zinc-100 text-zinc-500 font-bold py-4 rounded-xl uppercase tracking-widest text-[10px] hover:bg-zinc-200 transition-all">Dismiss</button>
                  </div>
                  
                  <style>{`
                    @media print {
                      .no-print { display: none !important; }
                      body * { visibility: hidden; }
                      .animate-in { animation: none !important; }
                      .fixed.inset-0.z-\\[200\\] { 
                        position: absolute; 
                        left: 0; top: 0; 
                        width: 100%; 
                        height: auto; 
                        visibility: visible !important;
                        background: white !important;
                        padding: 0;
                        margin: 0;
                      }
                      .fixed.inset-0.z-\\[200\\] * { visibility: visible !important; }
                      .max-w-sm { max-width: 100% !important; border: none !important; box-shadow: none !important; }
                    }
                  `}</style>
               </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ActionModal;
