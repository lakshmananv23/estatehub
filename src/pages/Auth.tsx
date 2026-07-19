import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Building2, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  ArrowRight
} from 'lucide-react';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestore-errors';

export const Auth: React.FC = () => {
  const navigate = useNavigate();
  const { addNotification, updateUserProfile, setUserRole, setIsLoggedIn } = useApp();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    
    // Determine default role based on the email context
    let role: 'user' | 'agent' | 'admin' = 'user';
    const emailLower = email.toLowerCase();
    if (emailLower.includes('admin')) {
      role = 'admin';
    } else if (emailLower.includes('agent')) {
      role = 'agent';
    }

    if (isLogin) {
      if (!email || !password) return;
      
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Fetch role from Firestore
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
              name: name || user.email?.split('@')[0].toUpperCase() || 'User',
              role: role,
              createdAt: new Date().toISOString()
            });
            finalRole = role;
          }
        } catch (dbErr) {
          console.error("Firestore fetch error on login:", dbErr);
          handleFirestoreError(dbErr, OperationType.GET, `users/${user.uid}`);
        }

        setUserRole(finalRole);
        addNotification(
          'Login Successful',
          `Welcome back! Authenticated successfully as ${finalRole.toUpperCase()} (${email}).`,
          'success'
        );

        // Automatic dashboard redirection based on role
        if (finalRole === 'admin') {
          navigate('/admin-dashboard');
        } else if (finalRole === 'agent') {
          navigate('/agent/dashboard');
        } else {
          navigate('/user-dashboard');
        }
      } catch (error: any) {
        console.error("Login error:", error);
        setErrorMsg("Email or password is incorrect");
      }
    } else {
      if (!email || !password) return;

      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Save new user profile and role in Firestore
        try {
          const docRef = doc(db, 'users', user.uid);
          await setDoc(docRef, {
            uid: user.uid,
            email: user.email,
            name: name || user.email?.split('@')[0].toUpperCase() || 'User',
            role: role,
            phone: phone || '',
            createdAt: new Date().toISOString()
          });
        } catch (dbErr) {
          console.error("Firestore write error on registration:", dbErr);
          handleFirestoreError(dbErr, OperationType.WRITE, `users/${user.uid}`);
        }

        setUserRole(role);
        addNotification(
          'Registration Complete',
          `Welcome to EstateHub! Authenticated successfully as ${role.toUpperCase()} (${email}).`,
          'success'
        );

        // Automatic dashboard redirection based on role
        if (role === 'admin') {
          navigate('/admin-dashboard');
        } else if (role === 'agent') {
          navigate('/agent/dashboard');
        } else {
          navigate('/user-dashboard');
        }
      } catch (error: any) {
        console.error("Registration error:", error);
        if (error.code === 'auth/email-already-in-use') {
          setErrorMsg("User already exists. Please sign in");
        } else if (error.message) {
          setErrorMsg(error.message);
        } else {
          setErrorMsg("An error occurred during registration. Please try again.");
        }
      }
    }
  };

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Decorative blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-900/10 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-md bg-zinc-950/40 border border-zinc-850 rounded-3xl p-8 shadow-2xl text-left">
        
        {/* Brand identity */}
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-amber-500 border border-zinc-800 mb-2">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight font-display uppercase">
            {isLogin ? 'Sign In to EstateHub' : 'Create Your Account'}
          </h2>
          <p className="text-2xs text-zinc-400 font-normal">
            {isLogin ? 'Discover premium listings and schedule visits' : 'Join our network of buyers, rent agents, and brokers'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-400 font-semibold text-center">
            {errorMsg}
          </div>
        )}

        {/* Auth form */}
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  required
                  placeholder="Aria Sterling"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="email"
                required
                placeholder="aria@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
              />
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Phone Number (Optional)</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="tel"
                  placeholder="+1 (555) 012-3456"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Security Password</label>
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
          </div>

          {isLogin && (
            <div className="flex items-center justify-between text-2xs font-semibold pt-1 text-amber-500">
              <label className="flex items-center gap-1.5 text-zinc-400 cursor-pointer font-normal">
                <input type="checkbox" className="rounded accent-amber-500" />
                <span>Remember me</span>
              </label>
              <a href="#" className="hover:underline">Forgot password?</a>
            </div>
          )}

          <button
            type="submit"
            className="w-full mt-4 flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs py-3.5 transition-all shadow-md active:scale-[0.99] cursor-pointer"
          >
            <span>{isLogin ? 'Sign In Now' : 'Register Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </form>

        {/* Divider and social options */}
        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-zinc-900" /></div>
          <span className="relative bg-[#0b0b0d] px-3 text-[10px] font-bold uppercase tracking-wider text-zinc-500 font-mono">social connection</span>
        </div>

        <div className="flex justify-center">
          <button 
            onClick={() => {
              addNotification('Google Connection', 'Simulating Google OAuth credential lookup.', 'info');
              navigate('/');
            }}
            className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-zinc-850 bg-zinc-900/40 py-2.5 text-2xs font-extrabold text-zinc-300 hover:bg-zinc-900 hover:text-white transition-all cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
            <span>Continue with Google</span>
          </button>
        </div>

        {/* Role testing instruction guidelines */}
        <div className="mt-6 bg-zinc-900/50 border border-zinc-850 p-4 rounded-2xl">
          <h4 className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-1">Access Guidelines</h4>
          <p className="text-[11px] text-zinc-400 leading-normal font-normal">
            EstateHub assigns dashboards based on the logged in credentials.
          </p>
          <ul className="text-[10px] text-zinc-500 space-y-1 mt-2 list-inside list-disc">
            <li>For <span className="text-zinc-300 font-bold">Agent Dashboard</span>, log in using any email containing <span className="text-amber-500 font-mono">agent</span> (e.g., <span className="text-zinc-400 font-mono">agent@estatehub.com</span>)</li>
            <li>Any other email will sign you in as a standard <span className="text-zinc-300 font-bold">Buyer</span>.</li>
          </ul>
        </div>

        {/* Switch mode */}
        <p className="mt-8 text-center text-xs text-zinc-400 font-medium">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setErrorMsg('');
            }}
            className="text-amber-500 font-bold hover:underline cursor-pointer"
          >
            {isLogin ? 'Register here' : 'Sign in here'}
          </button>
        </p>

        <p className="mt-4 text-center text-xs text-zinc-500 border-t border-zinc-900/60 pt-4">
          Are you an Agent?{' '}
          <Link to="/agent-login" className="text-amber-500 font-bold hover:underline">
            Go to Agent Portal
          </Link>
        </p>

      </div>
    </div>
  );
};
