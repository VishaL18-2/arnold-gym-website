import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import emailjs from '@emailjs/browser';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    });
    const [status, setStatus] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('sending');
        try {
            await addDoc(collection(db, "inquiries"), {
                ...formData,
                date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
                timestamp: new Date()
            });

            // --- Send Email Notification to Owner ---
            const emailParams = {
                user_name: formData.name,
                user_email: formData.email,
                phone: formData.phone,
                message: formData.message,
                to_name: "Arnold Gym Owner"
            };

            await emailjs.send(
                'service_97qao2i', 
                'template_w6csdut', 
                emailParams,
                'nfpH6FTxFpWNNugsg'
            );

            setStatus('success');
            setFormData({ name: '', email: '', phone: '', message: '' });
        } catch (error) {
            console.error("Error adding document: ", error);
            setStatus('error');
        }
    };

    return (
        <section id="contact" className="py-24 bg-zinc-950 relative overflow-hidden">
            <div className="container mx-auto px-6 relative z-10">
                <div className="text-center mb-16">
                    <h2 className="text-5xl font-black text-white italic tracking-tighter uppercase">Get In <span className="text-orange-500">Touch</span></h2>
                    <p className="text-zinc-500 mt-4 max-w-xl mx-auto font-medium">Ready to start your transformation? Send us a message and our team will get back to you within 24 hours.</p>
                </div>

                <div className="grid lg:grid-cols-2 gap-12 bg-zinc-900/30 p-8 rounded-3xl border border-white/5 backdrop-blur-xl">
                    {/* Contact Info */}
                    <div className="space-y-8">
                        <div>
                            <h3 className="text-2xl font-black text-white uppercase italic mb-6">Contact Information</h3>
                            <p className="text-zinc-400 mb-8 font-medium">Have questions about our plans or facilities? We're here to help you achieve your fitness goals.</p>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center gap-4 group">
                                <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center border border-orange-500/20 group-hover:bg-orange-500 transition-all duration-300">
                                    <Phone className="text-orange-500 group-hover:text-white" size={20} />
                                </div>
                                <div>
                                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Phone Number</p>
                                    <p className="text-white font-black text-lg">+91 98765 43210</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 group">
                                <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center border border-orange-500/20 group-hover:bg-orange-500 transition-all duration-300">
                                    <Mail className="text-orange-500 group-hover:text-white" size={20} />
                                </div>
                                <div>
                                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Email Address</p>
                                    <p className="text-white font-black text-lg">info@arnoldgym.com</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 group">
                                <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center border border-orange-500/20 group-hover:bg-orange-500 transition-all duration-300">
                                    <MapPin className="text-orange-500 group-hover:text-white" size={20} />
                                </div>
                                <div>
                                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Location</p>
                                    <p className="text-white font-black text-lg">Mumbai, Maharashtra, India</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Inquiry Form */}
                    <div className="bg-zinc-950/50 p-8 rounded-2xl border border-white/5">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Your Name</label>
                                    <input 
                                        type="text" required
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition-all"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Phone Number</label>
                                    <input 
                                        type="tel" required
                                        value={formData.phone}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition-all"
                                        placeholder="+91 00000 00000"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Email Address</label>
                                <input 
                                    type="email" required
                                    value={formData.email}
                                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition-all"
                                    placeholder="john@example.com"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-zinc-500 text-[10px] font-black uppercase tracking-widest ml-1">Message</label>
                                <textarea 
                                    rows="4" required
                                    value={formData.message}
                                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-orange-500 transition-all resize-none"
                                    placeholder="Tell us about your fitness goals..."
                                ></textarea>
                            </div>

                            <button 
                                type="submit"
                                disabled={status === 'sending'}
                                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-4 rounded-xl flex items-center justify-center gap-3 transition-all uppercase italic tracking-tighter disabled:opacity-50"
                            >
                                {status === 'sending' ? 'Sending...' : <>Send Message <Send size={18} /></>}
                            </button>

                            {status === 'success' && (
                                <p className="text-green-500 text-center font-bold text-sm">Message sent successfully! We'll call you soon.</p>
                            )}
                            {status === 'error' && (
                                <p className="text-red-500 text-center font-bold text-sm">Something went wrong. Please try again.</p>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Contact;
