import { motion } from 'framer-motion';
import { BicepsFlexed, Activity, HeartPulse, Trophy, Timer, Map } from 'lucide-react';

const Services = ({ openModal }) => {
  const services = [
    {
      icon: <BicepsFlexed className="w-10 h-10" />,
      title: "Personal Training",
      desc: "One-on-one sessions with our elite trainers tailored to your specific goals.",
      action: 'trainers'
    },
    {
      icon: <Timer className="w-10 h-10" />,
      title: "Gym Timings",
      desc: "Morning: 5:00 AM - 10:00 AM | Evening: 3:30 PM - 9:30 PM",
      showButton: false
    }
  ];

  return (
    <section id="services" className="py-24 bg-zinc-950 border-t border-zinc-900 relative">
      <div className="absolute top-0 right-0 w-1/3 h-64 bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="text-center mb-16">
          <motion.h4 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary font-bold tracking-widest uppercase mb-2"
          >
            Our Elite Services
          </motion.h4>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-white uppercase italic"
          >
            UNLEASH YOUR <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">POTENTIAL</span>
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10 max-w-4xl mx-auto">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-zinc-900/40 p-10 rounded-3xl border border-zinc-800/50 hover:border-primary/50 transition-all group backdrop-blur-xl relative overflow-hidden"
            >
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 blur-3xl rounded-full" />
              
              <div className="w-20 h-20 bg-zinc-950 flex items-center justify-center rounded-2xl mb-8 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-200 shadow-2xl shadow-black relative z-10">
                {service.icon}
              </div>
              <h3 className="text-3xl font-black text-white mb-4 group-hover:text-primary transition-colors uppercase italic tracking-tighter">{service.title}</h3>
              <p className="text-zinc-500 font-medium leading-relaxed mb-10 text-lg">
                {service.desc}
              </p>
              {service.showButton !== false && (
                <button 
                  onClick={() => openModal(service.action)}
                  className="w-full py-5 bg-zinc-950 border border-zinc-800 hover:border-primary text-white font-black uppercase tracking-[0.2em] text-xs transition-all hover:bg-primary group-hover:border-primary/50 shadow-xl"
                >
                  Join Now
                </button>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
