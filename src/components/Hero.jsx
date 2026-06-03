import { motion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';

const Hero = ({ openModal }) => {
  return (
    <section id="home" className="relative h-screen w-full flex items-center justify-center overflow-hidden">
      {/* Elite Background Overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/70 to-zinc-950/20 z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent z-10" />
        <img 
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2970&auto=format&fit=crop" 
          alt="Arnold Gym Elite Interior"
          className="w-full h-full object-cover object-center opacity-60 scale-105 transition-transform duration-200 hover:scale-110"
        />
        {/* Animated Glow Spot */}
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-primary/10 blur-[100px] rounded-full animate-pulse" />
      </div>

      <div className="container relative z-20 mx-auto px-6 max-w-7xl pt-20">
        <div className="max-w-3xl">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 border border-white/5 backdrop-blur-md mb-6 relative overflow-hidden group"
          >
            <div className="absolute inset-0 animate-shimmer opacity-30" />
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse z-10" />
            <span className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em] z-10">Transform Your Reality</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-6xl md:text-8xl lg:text-9xl font-black mb-6 leading-[0.9] font-bebas"
          >
            <span className="text-white">UNLEASH</span> <br/>
            <span className="text-stroke-glow text-transparent">
              INNER BEAST
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-zinc-500 mb-10 max-w-2xl font-medium leading-relaxed uppercase tracking-tight"
          >
            Forge your legacy in the most elite fitness sanctuary. Where sweat meets science and limits are shattered.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-6"
          >
            <button 
              onClick={() => openModal('trial')} 
              className="w-full sm:w-auto px-10 py-5 bg-primary text-white font-black rounded-2xl flex items-center justify-center gap-3 transition-all transform hover:scale-105 active:scale-95 group uppercase tracking-widest relative overflow-hidden"
            >
              <div className="absolute inset-0 animate-shimmer opacity-50" />
              <span className="z-10">Start Free Trial</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform z-10" />
            </button>
            
            <button 
              onClick={() => openModal('video')} 
              className="w-full sm:w-auto px-10 py-5 bg-zinc-900/50 backdrop-blur-md text-white font-black rounded-2xl flex items-center justify-center gap-3 transition-all border border-white/10 hover:border-primary group uppercase tracking-widest"
            >
              <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center group-hover:bg-primary transition-colors">
                <Play className="w-4 h-4 text-white" fill="currentColor" />
              </div>
              Watch Tour
            </button>
          </motion.div>
        </div>
      </div>

      {/* Socials / Side text */}
      <div className="absolute right-0 bottom-32 hidden md:flex flex-col items-center gap-6 z-20 px-8">
        <span className="[writing-mode:vertical-lr] text-zinc-500 tracking-[0.3em] text-sm uppercase font-semibold rotate-180">
          Scroll Down
        </span>
        <div className="w-[1px] h-16 bg-gradient-to-b from-primary to-transparent" />
      </div>
    </section>
  );
};

export default Hero;
