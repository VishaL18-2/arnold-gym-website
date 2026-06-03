import { motion } from 'framer-motion';

const Classes = ({ openModal, gymClasses }) => {
  const categories = gymClasses || [];

  return (
    <section id="classes" className="py-24 bg-zinc-950/50">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="max-w-xl">
            <h4 className="text-primary font-bold tracking-widest uppercase mb-2">Join us</h4>
            <h2 className="text-4xl md:text-5xl font-black text-white">OUR PREMIUM <span className="text-primary">CLASSES</span></h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {(gymClasses && gymClasses.length > 0 ? gymClasses : [
            { id: 'default', name: 'Strength & Conditioning', time: 'MORNING: 6:00 AM - 10:00 AM', image: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=2940&auto=format&fit=crop' }
          ]).map((cl) => (
            <motion.div 
              key={cl.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative h-[450px] group rounded-[2.5rem] overflow-hidden shadow-2xl border border-zinc-900 bg-zinc-900/50"
            >
              <img 
                src={cl.image} 
                alt={cl.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale-[0.2] group-hover:grayscale-0"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute inset-x-0 bottom-0 p-8 pt-20 bg-gradient-to-t from-zinc-950 via-zinc-950/90 to-transparent">
                <p className="text-primary text-[9px] font-black uppercase tracking-[0.4em] mb-3 italic">{cl.time}</p>
                <h3 className="text-2xl md:text-3xl font-black text-white uppercase italic leading-tight tracking-tighter transition-transform group-hover:-translate-y-1">{cl.name}</h3>
                <div className="w-10 h-1 bg-primary/30 mt-4 group-hover:w-20 transition-all duration-500 rounded-full" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Classes;
