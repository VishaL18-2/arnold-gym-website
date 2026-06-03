import { Dumbbell } from 'lucide-react';

const Footer = ({ openModal }) => {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 pt-20 pb-10">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-2">
            <a href="#" className="flex items-center gap-2 mb-6">
              <Dumbbell className="w-8 h-8 text-primary" />
              <span className="text-2xl font-display font-black tracking-wider text-white">ARNOLD<span className="text-primary ml-1">GYM</span></span>
            </a>
            <p className="text-zinc-400 font-light max-w-sm mb-8 leading-relaxed">
              We provide the ultimate space to push your limits, break barriers, and become the strongest version of yourself.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold uppercase tracking-widest text-lg mb-6">Quick Links</h4>
            <ul className="space-y-4">
              <li><a href="#home" className="text-zinc-400 hover:text-primary transition-colors font-medium">Home</a></li>
              <li><a href="#services" className="text-zinc-400 hover:text-primary transition-colors font-medium">Services</a></li>
              <li><a href="#classes" className="text-zinc-400 hover:text-primary transition-colors font-medium">Classes</a></li>
              <li><a href="#pricing" className="text-zinc-400 hover:text-primary transition-colors font-medium">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold uppercase tracking-widest text-lg mb-6">Contact</h4>
            <ul className="space-y-4 text-zinc-400 font-light">
              <li>123 Savage Lane</li>
              <li>Beast City, NY 10001</li>
              <li><a href="mailto:info@arnoldgym.com" className="hover:text-primary transition-colors font-medium">info@arnoldgym.com</a></li>
              <li><a href="tel:+1234567890" className="hover:text-primary transition-colors font-medium">+1 (234) 567-890</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-zinc-900 pt-8 flex flex-col md:flex-row items-center justify-between text-zinc-600 text-sm font-medium">
          <p>&copy; {new Date().getFullYear()} Arnold Gym. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
