import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Classes from './components/Classes';
import Pricing from './components/Pricing';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ActionModal from './components/ActionModal';
import OwnerDashboard from './components/OwnerDashboard';
import DailyAttendance from './components/DailyAttendance';
import { db } from './firebase';
import { collection, onSnapshot, doc, setDoc, updateDoc, query } from 'firebase/firestore';
import { Bell } from 'lucide-react';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('join');
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [gymClasses, setGymClasses] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notices, setNotices] = useState([]);
  const [memberConfig, setMemberConfig] = useState({ lastId: 0 });
  const [gymSettings, setGymSettings] = useState({ tourVideoUrl: 'https://www.youtube.com/embed/eaRQF-7trhk' });
  const [loading, setLoading] = useState(true);

  // Sync with Firestore on mount
  useEffect(() => {
    const unsubMembers = onSnapshot(collection(db, "members"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setRegisteredUsers(data);

      // Update currentUser from firestore if it exists
      const savedEmail = localStorage.getItem('currentUserEmail');
      if (savedEmail) {
        const user = data.find(u => u.email === savedEmail);
        if (user) setCurrentUser(user);
      }
    });

    const unsubClasses = onSnapshot(collection(db, "classes"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      if (data.length > 0) setGymClasses(data);
    });

    const unsubTrainers = onSnapshot(collection(db, "trainers"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      if (data.length > 0) setTrainers(data);
    });

    const unsubInquiries = onSnapshot(collection(db, "inquiries"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setInquiries(data);
    });

    const unsubAttendance = onSnapshot(collection(db, "attendance"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setAttendance(data);
    });

    const unsubPayments = onSnapshot(collection(db, "payments"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setPayments(data);
    });

    const unsubNotices = onSnapshot(collection(db, "notices"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setNotices(data);
    });

    const unsubConfig = onSnapshot(doc(db, "config", "member_id"), (docSnap) => {
      if (docSnap.exists()) {
        setMemberConfig(docSnap.data());
      }
    });

    const unsubSettings = onSnapshot(doc(db, "config", "gym_settings"), (docSnap) => {
      if (docSnap.exists()) {
        setGymSettings(docSnap.data());
      }
      setLoading(false);
    });

    return () => {
      unsubMembers();
      unsubClasses();
      unsubTrainers();
      unsubInquiries();
      unsubAttendance();
      unsubPayments();
      unsubNotices();
      unsubConfig();
      unsubSettings();
    };
  }, []);

  const handleRegister = async (name, email, password, phone) => {
    if (registeredUsers.find(u => u.email === email)) {
      return { success: false, message: "Email already registered!" };
    }

    const nextId = (memberConfig.lastId || 0) + 1;

    const newUser = {
      name,
      email,
      password,
      memberId: `AG${nextId}`,
      phone: phone || 'N/A',
      joiningDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      paymentStatus: 'DUE',
      photo: null
    };

    // Save to Firestore (Permanent Cloud Sync)
    await setDoc(doc(db, "members", email), newUser);
    await setDoc(doc(db, "config", "member_id"), { lastId: nextId });

    // --- Real Email Logic via EmailJS ---
    const emailParams = {
      member_id: `AG${nextId}`,
      user_name: name,
      user_email: email,
      message: `Welcome to Arnold GYM! Your Member ID is AG${nextId}. Maintain your discipline and shatter your limits.`
    };

    emailjs.send(
      'service_97qao2i', // Service ID
      'template_w6csdut', // Template ID
      emailParams,
      'nfpH6FTxFpWNNugsg' // Public Key
    ).then((result) => {
      console.log("Email Sent Successfully!", result.text);
    }, (error) => {
      console.error("Email Sending Failed:", error.text);
    });

    setCurrentUser(newUser);
    setIsLoggedIn(true);
    return { success: true, memberId: `AG${nextId}` };
  };

  const handleLogin = (identifier, password) => {
    // identifier can be email or memberId (string)
    const user = registeredUsers.find(u =>
      u.email.toLowerCase() === identifier.toLowerCase() ||
      String(u.memberId) === String(identifier)
    );

    if (!user) return { success: false, message: "Account not found with this ID/Email." };
    if (user.password !== password) return { success: false, message: "Incorrect password!" };

    setCurrentUser(user);
    setIsLoggedIn(true);
    return { success: true };
  };

  const handleResetPassword = async (email, newPassword) => {
    const userIndex = registeredUsers.findIndex(u => u.email === email);
    if (userIndex === -1) return { success: false, message: "No account found with this email." };

    const userRef = doc(db, "members", email);
    await updateDoc(userRef, { password: newPassword });

    return { success: true, message: "Password reset successfully! You can now login." };
  };

  const handleUpdateProfile = async (updates) => {
    if (!currentUser) return { success: false, message: "No active session." };
    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);
    await updateDoc(doc(db, "members", currentUser.email), updates);
    return { success: true };
  };

  const handleUpdateGymSettings = async (newSettings) => {
    const updated = { ...gymSettings, ...newSettings };
    setGymSettings(updated);
    await setDoc(doc(db, "config", "gym_settings"), updated);
  };

  const handleTrialRequest = async (name, email, phone) => {
    const newTrial = {
      name,
      email,
      phone,
      type: 'FREE_TRIAL',
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Active',
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      createdAt: new Date()
    };

    await setDoc(doc(db, "inquiries", `${Date.now()}_${email.replace(/[^a-zA-Z0-9]/g, '')}`), newTrial);
    return { success: true };
  };

  const openModal = (type = 'join') => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-noise opacity-[0.02]" />
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-600/10 blur-[80px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/5 blur-[80px] rounded-full animate-pulse-slow" />
        <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-zinc-500 font-bold uppercase tracking-[0.3em] text-[10px] animate-pulse">Initializing Elite OS...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-zinc-950 font-sans relative overflow-hidden">
        {notices.length > 0 && (
          <div className="bg-orange-600 text-white py-2 px-4 relative z-[1000] overflow-hidden whitespace-nowrap shadow-xl border-b border-orange-500/30">
             <div className="flex items-center justify-center gap-12 animate-marquee font-black uppercase tracking-widest text-[10px]">
                {/* Repeated content for continuous loop */}
                {[...notices, ...notices, ...notices].map((n, i) => (
                   <div key={i} className="flex items-center gap-3">
                      <Bell size={12} className="text-white/80" />
                      <span>{n.message}</span>
                      <span className="w-1.5 h-1.5 bg-white/40 rounded-full" />
                   </div>
                ))}
             </div>
             <style>{`
                @keyframes marquee {
                  0% { transform: translateX(0); }
                  100% { transform: translateX(-33.33%); }
                }
                .animate-marquee {
                  display: inline-flex;
                  animation: marquee 30s linear infinite;
                }
             `}</style>
          </div>
        )}
        {/* Mouse Glow Effect - Performance Adjusted */}
        <div
          className="cursor-glow fixed hidden md:block opacity-40 blur-[80px]"
          style={{
            transform: `translate(${mousePos.x - 300}px, ${mousePos.y - 300}px)`
          }}
        />

        {/* Optimized Noise Overlay */}
        <div className="fixed inset-0 bg-noise z-[100] pointer-events-none opacity-[0.03]" />

        <Routes>
          <Route path="/" element={
            <>
              <Navbar openModal={openModal} isLoggedIn={isLoggedIn} currentUser={currentUser} />
              <main>
                <Hero openModal={openModal} />
                <Services openModal={openModal} />
                <Classes openModal={openModal} gymClasses={gymClasses} />
                <Pricing openModal={openModal} />
                <Contact />
              </main>
              <Footer openModal={openModal} />
            </>
          } />
          <Route path="/owner" element={
            <OwnerDashboard
              users={registeredUsers}
              setUsers={setRegisteredUsers}
              gymClasses={gymClasses}
              setGymClasses={setGymClasses}
              trainers={trainers}
              setTrainers={setTrainers}
              inquiries={inquiries}
              attendance={attendance}
              payments={payments}
              notices={notices}
              gymSettings={gymSettings}
              handleUpdateGymSettings={handleUpdateGymSettings}
            />
          } />
          <Route path="/attendance" element={
            <DailyAttendance 
              users={registeredUsers}
              attendance={attendance}
            />
          } />
        </Routes>

        {isModalOpen && (
          <ActionModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            type={modalType}
            setIsLoggedIn={setIsLoggedIn}
            handleRegister={handleRegister}
            handleLogin={handleLogin}
            handleUpdateProfile={handleUpdateProfile}
            handleResetPassword={handleResetPassword}
            handleTrialRequest={handleTrialRequest}
            currentUser={currentUser}
            registeredUsers={registeredUsers}
            trainers={trainers}
            attendance={attendance}
            gymSettings={gymSettings}
          />
        )}
      </div>
    </Router>
  );
}

export default App;
