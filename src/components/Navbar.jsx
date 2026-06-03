import { useState, useEffect } from 'react';
import { Menu, X, Dumbbell, User, ShieldCheck, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Navbar = ({ openModal, isLoggedIn, currentUser }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/#home' },
    { name: 'Services', href: '/#services' },
    { name: 'Classes', href: '/#classes' },
    { name: 'Pricing', href: '/#pricing' },
  ];

  return (
    <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-zinc-950/90 backdrop-blur-md py-4 shadow-lg shadow-black/50 border-b border-zinc-800' : 'bg-transparent py-6'}`}>
      <div className="container mx-auto px-6 max-w-7xl flex items-center justify-between">
        <a href="#home" className="flex items-center gap-2 group">
          <Dumbbell className="w-8 h-8 text-primary group-hover:rotate-12 transition-transform duration-300" />
          <span className="text-2xl font-display font-black tracking-wider text-white">ARNOLD<span className="text-primary ml-1">GYM</span></span>
        </a>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a key={link.name} href={link.href} className="text-zinc-300 hover:text-primary transition-colors font-medium text-sm tracking-wide uppercase">
              {link.name}
            </a>
          ))}
          <Link to="/attendance" className="flex items-center gap-1.5 text-orange-500/80 hover:text-primary transition-colors font-black text-[10px] uppercase tracking-[0.2em] border border-orange-500/20 hover:border-primary/30 px-3 py-1.5 rounded-lg mr-2 bg-orange-500/5">
            <Clock className="w-3.5 h-3.5" />
            Daily Attendance
          </Link>
          <Link to="/owner" className="flex items-center gap-1.5 text-zinc-500 hover:text-primary transition-colors font-black text-[10px] uppercase tracking-[0.2em] border border-zinc-800 hover:border-primary/30 px-3 py-1.5 rounded-lg mr-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            Owner Portal
          </Link>
          {isLoggedIn ? (
            <button onClick={() => openModal('dashboard')} className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white px-5 py-2.5 rounded-full font-bold transition-all duration-300">
              <User className="w-4 h-4 text-primary" />
              My Profile
            </button>
          ) : (
            <button onClick={() => openModal('auth')} className="bg-primary hover:bg-orange-600 text-white px-6 py-2.5 rounded-full font-bold transition-all duration-300 transform hover:scale-105 shadow-[0_0_15px_rgba(255,77,0,0.4)] hover:shadow-[0_0_25px_rgba(255,77,0,0.6)]">
              Join Now
            </button>
          )}
        </nav>

        {/* Mobile Toggle */}
        <button className="md:hidden text-white focus:outline-none" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="absolute top-full left-0 w-full bg-zinc-900 border-b border-zinc-800 py-4 px-6 flex flex-col gap-4 md:hidden"
        >
          {navLinks.map((link) => (
            <a key={link.name} href={link.href} onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 hover:text-primary transition-colors font-medium text-lg tracking-wide uppercase">
              {link.name}
            </a>
          ))}
          <Link to="/attendance" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-orange-500 font-black text-sm uppercase tracking-widest border border-orange-500/20 px-4 py-3 rounded-xl bg-orange-500/5">
            <Clock className="w-5 h-5" />
            Daily Attendance
          </Link>
          <Link to="/owner" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-zinc-400 font-black text-sm uppercase tracking-widest border border-zinc-800 px-4 py-3 rounded-xl">
            <ShieldCheck className="w-5 h-5" />
            Owner Portal
          </Link>
          {isLoggedIn ? (
            <button onClick={() => { setMobileMenuOpen(false); openModal('dashboard'); }} className="flex items-center justify-center gap-2 bg-zinc-800 border border-zinc-700 text-white px-6 py-3 rounded-full font-bold mt-2">
              <User className="w-5 h-5 text-primary" />
              My Profile
            </button>
          ) : (
            <button onClick={() => { setMobileMenuOpen(false); openModal('auth'); }} className="bg-primary text-center text-white px-6 py-3 rounded-full font-bold mt-2">
              Join Now
            </button>
          )}
        </motion.div>
      )}
    </header>
  );
};

export default Navbar;
