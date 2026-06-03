import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const Pricing = ({ openModal }) => {
  const plans = [
    {
      name: "Basic Membership",
      price: "₹600",
      features: [
        "Full Gym Access",
        "Free Weights Area",
        "Locker Room Access"
      ],
      recommended: true
    }
  ];

  return (
    <section id="pricing" className="py-24 bg-zinc-950 border-t border-zinc-900 relative">
      <div className="absolute bottom-0 left-0 w-1/3 h-64 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
      
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="text-center mb-16">
          <motion.h4 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary font-bold tracking-widest uppercase mb-2"
          >
            Membership
          </motion.h4>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-white uppercase italic"
          >
            BEST VALUE <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">PLAN</span>
          </motion.h2>
        </div>

        <div className="flex justify-center relative z-10">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className={`p-10 md:p-14 rounded-[2.5rem] bg-zinc-900 border-2 border-primary shadow-[0_0_80px_rgba(255,77,0,0.15)] max-w-xl w-full relative overflow-hidden`}
            >
              <div className="absolute top-0 right-10 transform -translate-y-1/2 bg-primary text-white uppercase font-black italic tracking-[0.2em] text-xs py-3 px-8 rounded-full shadow-lg shadow-primary/20">
                Most Chosen
              </div>
              
              <h3 className="text-3xl font-black text-white mb-4 uppercase italic tracking-tighter">{plan.name}</h3>
              <div className="flex items-baseline gap-2 mb-10 pb-6 border-b border-zinc-800">
                <span className="text-6xl font-black text-primary italic tracking-tighter">{plan.price}</span>
                <span className="text-zinc-500 font-bold uppercase text-sm tracking-widest">/ month</span>
              </div>
              
              <ul className="space-y-5 mb-12">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-5">
                    <div className="rounded-full p-1.5 bg-primary/20 text-primary shadow-inner">
                      <Check className="w-5 h-5" strokeWidth={4} />
                    </div>
                    <span className="text-zinc-300 font-bold text-lg italic tracking-tight">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <button 
                onClick={() => openModal('subscribe')} 
                className={`w-full py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-xs transition-all bg-primary text-white hover:bg-orange-600 hover:shadow-[0_0_30px_rgba(255,77,0,0.4)] active:scale-95 shadow-xl shadow-black`}
              >
                Get Started Now
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
