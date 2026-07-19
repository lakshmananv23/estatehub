import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock 
} from 'lucide-react';

export const Contact: React.FC = () => {
  const { addNotification } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Buying Interest');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    // Send system notification
    addNotification(
      'New General Contact Inquiry',
      `Contact message from "${name}" regarding "${subject}".`,
      'info'
    );

    addNotification(
      'Message Received',
      'Thank you! Your general message has been received. Our manager will reply within 2 hours.',
      'success'
    );

    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-screen py-16 text-left">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Page title */}
        <div className="max-w-2xl text-left space-y-2">
          <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-widest">GET IN TOUCH</span>
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-none font-display uppercase">Contact Our Headquarters</h1>
          <p className="text-xs text-zinc-400 font-normal">Have a legal zoning question, listing inquiry, or looking to partner? Reach out to our team.</p>
        </div>

        {/* Contact details grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Details & timings column */}
          <div className="lg:col-span-1 space-y-6">
            
            <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-6">
              
              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-zinc-900 text-amber-500 rounded-2xl shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display">Head Office</h4>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed font-normal">
                    Vaikunth, Lodha Ciel, Senapati Bapat Marg<br />
                    Worli, Mumbai, MH 400013, India
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-zinc-900 text-amber-500 rounded-2xl shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display">Direct Phones</h4>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed font-normal">
                    General: +91 22 5550 0190<br />
                    Brokerage Desk: +91 98111 22334
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-zinc-900 text-amber-500 rounded-2xl shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display">Digital Desk</h4>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed font-normal">
                    Support: contact@estatehub.com<br />
                    Media: pr@estatehub.com
                  </p>
                </div>
              </div>

            </div>

            {/* Operating hours */}
            <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5 font-display">
                <Clock className="w-4 h-4 text-amber-500" />
                Operating Hours
              </h4>
              <div className="space-y-2 text-xs text-zinc-400">
                <div className="flex justify-between py-1 border-b border-zinc-900/40">
                  <span>Monday - Friday</span>
                  <span className="font-semibold text-zinc-200">09:00 AM - 06:00 PM EST</span>
                </div>
                <div className="flex justify-between py-1 border-b border-zinc-900/40">
                  <span>Saturday</span>
                  <span className="font-semibold text-zinc-200">10:00 AM - 04:00 PM EST</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Sunday</span>
                  <span className="text-amber-500 font-bold">On-Call Brokerage Only</span>
                </div>
              </div>
            </div>

          </div>

          {/* Form Message column */}
          <div className="lg:col-span-2 bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display">Send General Message</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Subject Intent</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option className="bg-zinc-950 text-zinc-300" value="Buying Interest">Buying Interest</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Renting Inquiry">Renting Inquiry</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Zoning & Compliance">Zoning & Compliance</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Listing Partnership">Listing Partnership</option>
                  <option className="bg-zinc-950 text-zinc-300" value="Tech Support / Applet">Tech Support / Applet</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Detailed Message</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Draft your detailed message or legal inquiry here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                />
              </div>

              <button
                type="submit"
                className="rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs px-6 py-3 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Dispatch Message
              </button>

            </form>
          </div>

        </div>

      </div>
    </div>
  );
};
