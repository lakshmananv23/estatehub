import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Building2, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  MapPin, 
  Upload, 
  ArrowRight,
  Briefcase,
  AlertTriangle
} from 'lucide-react';
import { motion } from 'motion/react';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestore-errors';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
];

export const AgentRegister: React.FC = () => {
  const navigate = useNavigate();
  const { addNotification, updateUserProfile, setUserRole, setIsLoggedIn } = useApp();

  // Registration Fields
  const [fullName, setFullName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Error States
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');

  const validate = () => {
    const tempErrors: Record<string, string> = {};

    if (!fullName.trim()) tempErrors.fullName = 'Full Name is required';
    if (!agencyName.trim()) tempErrors.agencyName = 'Agency Name is required';
    if (!email.trim()) {
      tempErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = 'Enter a valid email address';
    }
    if (!phone.trim()) tempErrors.phone = 'Phone Number is required';
    if (!password) {
      tempErrors.password = 'Password is required';
    } else if (password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
    }
    if (password !== confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match';
    }
    if (!officeAddress.trim()) tempErrors.officeAddress = 'Office Address is required';
    if (!acceptTerms) tempErrors.acceptTerms = 'You must accept the terms & conditions';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError('');

    if (!validate()) {
      addNotification('Registration Failed', 'Please verify the validation errors below.', 'alert');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Since registering via the Agent portal, they are always assigned the 'agent' role
      const role = 'agent';
      
      try {
        const docRef = doc(db, 'users', user.uid);
        await setDoc(docRef, {
          uid: user.uid,
          email: user.email,
          name: fullName || user.email?.split('@')[0].toUpperCase() || 'User',
          role: role,
          phone: phone,
          agencyName: agencyName,
          officeAddress: officeAddress,
          avatar: selectedAvatar,
          createdAt: new Date().toISOString()
        });
      } catch (dbErr) {
        console.error("Firestore write error on agent registration:", dbErr);
        handleFirestoreError(dbErr, OperationType.WRITE, `users/${user.uid}`);
      }

      setUserRole(role);

      addNotification(
        'Broker Registration Complete',
        `Welcome to EstateHub India! You are registered as an agent for "${agencyName}".`,
        'success'
      );

      // Redirect to correct dashboard
      if (role === 'agent') {
        navigate('/agent/dashboard');
      } else {
        navigate('/user-dashboard');
      }
    } catch (error: any) {
      console.error("Broker registration error:", error);
      if (error.code === 'auth/email-already-in-use') {
        setGlobalError("User already exists. Please sign in");
      } else if (error.message) {
        setGlobalError(error.message);
      } else {
        setGlobalError("An error occurred during registration. Please try again.");
      }
    }
  };

  const triggerMockUpload = () => {
    addNotification('Photo Selector', 'Simulating image file upload stream...', 'info');
    // Rotate to a random preset as a fun simulation
    const randomIdx = Math.floor(Math.random() * PRESET_AVATARS.length);
    setSelectedAvatar(PRESET_AVATARS[randomIdx]);
  };

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Decorative Blur Vectors */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-900/10 rounded-full blur-3xl" />

      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-lg bg-zinc-950/40 border border-zinc-850 rounded-3xl p-8 shadow-2xl text-left"
      >
        
        {/* Header Title */}
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-amber-500 border border-zinc-800 mb-2">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight font-display uppercase">
            Become an Agent
          </h2>
          <p className="text-2xs text-zinc-400 font-normal">
            Join India\'s premier luxury real estate network and showcase elite listings
          </p>
        </div>

        {globalError && (
          <div className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-400 font-semibold text-center">
            {globalError}
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          
          {/* Avatar upload / selector section */}
          <div className="bg-zinc-900/30 border border-zinc-850 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4">
            <div className="relative">
              <img 
                src={selectedAvatar} 
                alt="Selected profile" 
                className="w-16 h-16 rounded-full object-cover border border-amber-500/40 shadow-sm"
              />
              <button 
                type="button"
                onClick={triggerMockUpload}
                className="absolute bottom-0 right-0 p-1 bg-amber-500 text-black rounded-full hover:bg-amber-600 shadow-lg cursor-pointer transition-transform hover:scale-105"
              >
                <Upload className="w-3 h-3" />
              </button>
            </div>
            
            <div className="text-center sm:text-left">
              <p className="text-2xs font-bold uppercase tracking-wider text-zinc-400">Profile Representation</p>
              <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed font-normal">
                Choose one of our professional broker presets below, or upload a custom visual representation.
              </p>
              <div className="flex gap-2.5 mt-2 justify-center sm:justify-start">
                {PRESET_AVATARS.map((avatar, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`w-8 h-8 rounded-full overflow-hidden border-2 cursor-pointer transition-all ${selectedAvatar === avatar ? 'border-amber-500 scale-105' : 'border-transparent opacity-60'}`}
                  >
                    <img src={avatar} className="w-full h-full object-cover" alt={`Preset ${i}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  placeholder="Karan Malhotra"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                />
              </div>
              {errors.fullName && <span className="text-[10px] text-red-500 font-semibold">{errors.fullName}</span>}
            </div>

            {/* Agency Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Agency Name</label>
              <div className="relative">
                <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  placeholder="Malhotra Estates Ltd"
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                />
              </div>
              {errors.agencyName && <span className="text-[10px] text-red-500 font-semibold">{errors.agencyName}</span>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  placeholder="karan@malhotraestates.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                />
              </div>
              {errors.email && <span className="text-[10px] text-red-500 font-semibold">{errors.email}</span>}
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="tel"
                  required
                  placeholder="+91 98222 33444"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                />
              </div>
              {errors.phone && <span className="text-[10px] text-red-500 font-semibold">{errors.phone}</span>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                />
              </div>
              {errors.password && <span className="text-[10px] text-red-500 font-semibold">{errors.password}</span>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                />
              </div>
              {errors.confirmPassword && <span className="text-[10px] text-red-500 font-semibold">{errors.confirmPassword}</span>}
            </div>
          </div>

          {/* Office Address */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Office Address</label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
              <textarea
                required
                rows={2}
                placeholder="Suite 1400, Maker Chambers VI, Nariman Point, Mumbai, MH 400021"
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
              />
            </div>
            {errors.officeAddress && <span className="text-[10px] text-red-500 font-semibold">{errors.officeAddress}</span>}
          </div>

          {/* Terms and conditions */}
          <div className="space-y-1.5">
            <label className="flex items-start gap-2.5 text-zinc-400 cursor-pointer font-normal">
              <input 
                type="checkbox" 
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 rounded accent-amber-500 shrink-0" 
              />
              <span className="text-2xs leading-normal">
                I authorize EstateHub India to verify my brokerage credentials and agree to the{' '}
                <a href="#" className="text-amber-500 hover:underline">Licensed Broker Agreement</a> and privacy mandates.
              </span>
            </label>
            {errors.acceptTerms && <span className="text-[10px] text-red-500 block font-semibold">{errors.acceptTerms}</span>}
          </div>

          <button
            type="submit"
            className="w-full mt-2 flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs py-3.5 transition-all shadow-md active:scale-[0.99] cursor-pointer"
          >
            <span>Register Professional Broker Account</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </form>

        {/* Links */}
        <p className="mt-8 text-center text-xs text-zinc-400 font-medium border-t border-zinc-900/60 pt-6">
          Already registered as an agent?{' '}
          <Link
            to="/agent-login"
            className="text-amber-500 font-bold hover:underline"
          >
            Sign in here
          </Link>
        </p>

        <p className="mt-4 text-center text-xs text-zinc-500">
          Not an Agent?{' '}
          <Link to="/auth" className="text-zinc-400 hover:text-amber-500 hover:underline font-semibold">
            Standard Login
          </Link>
        </p>

      </motion.div>
    </div>
  );
};
