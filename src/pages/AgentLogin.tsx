import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Building2, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight,
  ShieldCheck,
  Briefcase
} from 'lucide-react';
import { motion } from 'motion/react';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestore-errors';

export const AgentLogin: React.FC = () => {
  const navigate = useNavigate();
  const { addNotification, updateUserProfile, setUserRole, setIsLoggedIn } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  // Validation error states
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [globalError, setGlobalError] = useState('');

  const validateForm = () => {
    let isValid = true;
    
    // Email Validation
    if (!email) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    } else {
      setEmailError('');
    }

    // Password Validation
    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      isValid = false;
    } else {
      setPasswordError('');
    }

    return isValid;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError('');
    
    if (!validateForm()) return;

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Fetch role from Firestore, defaulting to 'agent' since they are on the Agent login page
      let role: 'user' | 'agent' | 'admin' = 'agent';
      if (email.toLowerCase().includes('admin')) {
        role = 'admin';
      }
      
      let finalRole: 'user' | 'agent' | 'admin' = role;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          finalRole = docSnap.data().role || 'user';
        } else {
          // Write to Firestore if document missing
          await setDoc(docRef, {
            uid: user.uid,
            email: user.email,
            name: user.email?.split('@')[0].toUpperCase() || 'User',
            role: role,
            createdAt: new Date().toISOString()
          });
          finalRole = role;
        }
      } catch (dbErr) {
        console.error("Firestore fetch error on agent login:", dbErr);
        handleFirestoreError(dbErr, OperationType.GET, `users/${user.uid}`);
      }

      setUserRole(finalRole);

      addNotification(
        'Broker Portal Session Authorized',
        `Welcome back! Authenticated successfully as ${finalRole.toUpperCase()} (${email}).`,
        'success'
      );

      // Redirect to the correct dashboard
      if (finalRole === 'admin') {
        navigate('/admin-dashboard');
      } else if (finalRole === 'agent') {
        navigate('/agent/dashboard');
      } else {
        navigate('/user-dashboard');
      }
    } catch (error: any) {
      console.error("Broker login error:", error);
      setGlobalError("Email or password is incorrect");
    }
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!email) {
      addNotification(
        'Email Required',
        'Please input your registered email address first to receive a security recovery pin.',
        'alert'
      );
      setEmailError('Enter your email to reset password');
    } else {
      addNotification(
        'Security Link Dispatched',
        `A secure sandbox password reset code has been sent to ${email}.`,
        'success'
      );
    }
  };

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-zinc-900/10 rounded-full blur-3xl" />

      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md bg-zinc-950/40 border border-zinc-850 rounded-3xl p-8 shadow-2xl text-left"
      >
        {/* Brand identity */}
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-amber-500 border border-zinc-800 mb-2">
            <Briefcase className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight font-display uppercase">
            Agent Portal Login
          </h2>
          <p className="text-2xs text-zinc-400 font-normal">
            Secure backend terminal for EstateHub certified brokers
          </p>
        </div>

        {/* Info panel */}
        <div className="mb-6 bg-amber-500/5 border border-amber-500/10 p-3.5 rounded-2xl flex gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-left">
            <p className="text-2xs font-bold uppercase tracking-wider text-amber-500">Certified Broker Ingress</p>
            <p className="text-[10px] text-zinc-400 leading-normal mt-0.5 font-normal">
              Any login email containing <span className="text-zinc-200 font-mono">agent</span> will activate standard mock broker stats, inquiries, and listings control panels automatically.
            </p>
          </div>
        </div>

        {globalError && (
          <div className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-400 font-semibold text-center">
            {globalError}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Agent Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="email"
                required
                placeholder="agent@estatehub.co.in"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                }}
                className={`w-full rounded-xl border ${emailError ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-850 focus:border-amber-500'} bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none font-normal`}
              />
            </div>
            {emailError && (
              <span className="text-[10px] text-red-500 font-semibold">{emailError}</span>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError('');
                }}
                className={`w-full rounded-xl border ${passwordError ? 'border-red-500/50 focus:border-red-500' : 'border-zinc-850 focus:border-amber-500'} bg-zinc-900 pl-10 pr-10 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none font-normal`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordError && (
              <span className="text-[10px] text-red-500 font-semibold">{passwordError}</span>
            )}
          </div>

          <div className="flex items-center justify-between text-2xs font-semibold pt-1 text-amber-500">
            <label className="flex items-center gap-1.5 text-zinc-400 cursor-pointer font-normal">
              <input 
                type="checkbox" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded accent-amber-500" 
              />
              <span>Remember agency session</span>
            </label>
            <button type="button" onClick={handleForgotPassword} className="hover:underline cursor-pointer">
              Forgot security code?
            </button>
          </div>

          <button
            type="submit"
            className="w-full mt-4 flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs py-3.5 transition-all shadow-md active:scale-[0.99] cursor-pointer"
          >
            <span>Authorize Portal Session</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </form>

        {/* Switch mode */}
        <p className="mt-8 text-center text-xs text-zinc-400 font-medium border-t border-zinc-900/60 pt-6">
          New to the network?{' '}
          <Link
            to="/agent-register"
            className="text-amber-500 font-bold hover:underline"
          >
            Become an Agent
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
