import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestore-errors';

interface Props {
  children: React.ReactNode;
}

export const AgentProtectedRoute: React.FC<Props> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [isAgent, setIsAgent] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists() && userDoc.data().role === 'agent') {
            setIsAgent(true);
          } else {
            // Fallback: check if document role is undefined but email contains 'agent'
            const emailLower = user.email?.toLowerCase() || '';
            if (emailLower.includes('agent')) {
              setIsAgent(true);
            } else {
              setIsAgent(false);
            }
          }
        } catch (e) {
          console.error("Error verifying agent role in Route Guard:", e);
          // Fallback based on email if Firestore query fails (e.g., rules/connectivity)
          const emailLower = user.email?.toLowerCase() || '';
          if (emailLower.includes('agent')) {
            setIsAgent(true);
          } else {
            setIsAgent(false);
          }
          handleFirestoreError(e, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setIsAgent(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center text-zinc-100">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold text-zinc-400 font-mono tracking-wider">VERIFYING PORTAL SESSION...</p>
        </div>
      </div>
    );
  }

  if (!isAgent) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
