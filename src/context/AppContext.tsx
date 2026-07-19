import React, { createContext, useContext, useState, useEffect } from 'react';
import { Property, Agent, Inquiry, SavedProperty, BookingHistory, Notification, SearchFilters } from '../types';
import { initialProperties, initialAgents } from '../data/propertiesData';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestore-errors';

export type UserRole = 'user' | 'buyer' | 'agent' | 'admin';

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  avatar: string;
  address: string;
  companyName?: string;
}

interface AppContextType {
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  isLoggedIn: boolean;
  setIsLoggedIn: (loggedIn: boolean) => void;
  logout: () => void;
  properties: Property[];
  agents: Agent[];
  bookings: BookingHistory[];
  inquiries: Inquiry[];
  notifications: Notification[];
  savedPropertyIds: string[];
  userProfile: UserProfile;
  updateUserProfile: (profile: UserProfile) => void;
  toggleSaveProperty: (propertyId: string) => void;
  addProperty: (property: Omit<Property, 'id' | 'addedDate'>) => void;
  updateProperty: (property: Property) => void;
  deleteProperty: (propertyId: string) => void;
  addBooking: (propertyId: string, date: string, timeSlot: string) => void;
  addInquiry: (propertyId: string, name: string, email: string, phone: string, message: string) => void;
  addNotification: (title: string, message: string, type: 'info' | 'alert' | 'success') => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  isSaved: (propertyId: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load properties from localStorage or use defaults
  const [properties, setProperties] = useState<Property[]>(() => {
    const saved = localStorage.getItem('estatehub_properties');
    return saved ? JSON.parse(saved) : initialProperties;
  });

  // Current user role for dashboard testing
  const [userRole, setUserRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem('estatehub_role');
    return (saved as UserRole) || 'user';
  });

  // Authentication states
  const [isLoggedIn, setIsLoggedInState] = useState<boolean>(() => {
    const saved = localStorage.getItem('estatehub_logged_in');
    return saved ? JSON.parse(saved) : true; // start logged in by default for smooth UX
  });

  const [savedPropertyIds, setSavedPropertyIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('estatehub_saved');
    return saved ? JSON.parse(saved) : [];
  });

  const [bookings, setBookings] = useState<BookingHistory[]>(() => {
    const saved = localStorage.getItem('estatehub_bookings');
    return saved ? JSON.parse(saved) : [
      {
        id: 'book-1',
        propertyId: 'prop-2',
        propertyName: 'Skyline Heights Penthouse',
        propertyAddress: 'Lodha World Towers, Worli, Mumbai',
        agentName: 'Priya Sharma',
        bookingDate: '2026-07-22',
        timeSlot: '11:00 AM - 12:00 PM',
        status: 'Confirmed'
      }
    ];
  });

  const [inquiries, setInquiries] = useState<Inquiry[]>(() => {
    const saved = localStorage.getItem('estatehub_inquiries');
    return saved ? JSON.parse(saved) : [
      {
        id: 'inq-1',
        propertyId: 'prop-1',
        propertyName: 'The Glass Pavilion Villa',
        clientName: 'Kabir Kapoor',
        clientEmail: 'kabir@example.com',
        clientPhone: '+91 99887 76655',
        message: 'Is this villa available for physical tours this weekend? I am pre-approved for financing.',
        date: '2026-07-18',
        status: 'New'
      }
    ];
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('estatehub_notifications');
    return saved ? JSON.parse(saved) : [
      {
        id: 'notif-1',
        title: 'Welcome to EstateHub India!',
        message: 'Explore our curated, premium Indian luxury properties list. Log in with an email containing "agent" to access broker operational systems.',
        date: '2026-07-19',
        read: false,
        type: 'success'
      }
    ];
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('estatehub_profile');
    return saved ? JSON.parse(saved) : {
      name: 'Aria Sharma',
      email: 'aria.sharma@example.com',
      phone: '+91 98765 43210',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      address: 'Vaikunth, Lodha Ciel, Worli, Mumbai, MH',
      companyName: 'Sharma Estates Private Limited'
    };
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('estatehub_properties', JSON.stringify(properties));
  }, [properties]);

  // Load properties from Firestore
  useEffect(() => {
    const loadFirestoreProperties = async () => {
      try {
        const { collection, getDocs } = await import('firebase/firestore');
        const querySnapshot = await getDocs(collection(db, 'properties'));
        const firestoreProps: Property[] = [];
        querySnapshot.forEach((doc) => {
          firestoreProps.push({ id: doc.id, ...doc.data() } as Property);
        });
        
        if (firestoreProps.length > 0) {
          setProperties(prev => {
            const merged = [...firestoreProps];
            prev.forEach(p => {
              if (!merged.some(mp => mp.id === p.id)) {
                merged.push(p);
              }
            });
            return merged;
          });
        }
      } catch (e) {
        console.error("Error loading properties from Firestore:", e);
        handleFirestoreError(e, OperationType.LIST, 'properties');
      }
    };
    loadFirestoreProperties();
  }, []);

  useEffect(() => {
    localStorage.setItem('estatehub_role', userRole);
  }, [userRole]);

  useEffect(() => {
    localStorage.setItem('estatehub_logged_in', JSON.stringify(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('estatehub_saved', JSON.stringify(savedPropertyIds));
  }, [savedPropertyIds]);

  useEffect(() => {
    localStorage.setItem('estatehub_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('estatehub_inquiries', JSON.stringify(inquiries));
  }, [inquiries]);

  useEffect(() => {
    localStorage.setItem('estatehub_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('estatehub_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  // Subscribe to Firebase Auth state updates
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setIsLoggedInState(true);
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          let role: UserRole = 'buyer';
          
          if (docSnap.exists()) {
            role = docSnap.data().role || 'buyer';
          } else {
            // Document doesn't exist yet, determine default role based on email context
            const emailLower = user.email?.toLowerCase() || '';
            if (emailLower.includes('admin')) {
              role = 'admin';
            } else if (emailLower.includes('agent')) {
              role = 'agent';
            } else {
              role = 'buyer';
            }
            
            // Save initial user doc in Firestore
            await setDoc(docRef, {
              uid: user.uid,
              email: user.email,
              name: user.displayName || user.email?.split('@')[0].toUpperCase() || 'User',
              role: role,
              createdAt: new Date().toISOString()
            });
          }
          
          setUserRoleState(role);
          setUserProfile({
            name: user.displayName || user.email?.split('@')[0].toUpperCase() || 'Buyer',
            email: user.email || '',
            phone: user.phoneNumber || '+91 99887 76655',
            avatar: role === 'agent'
                ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
                : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
            address: 'Worli, Mumbai, MH'
          });
        } catch (e) {
          console.error("Firestore error loading profile:", e);
          const emailLower = user.email?.toLowerCase() || '';
          const role: UserRole = emailLower.includes('admin') ? 'admin' : (emailLower.includes('agent') ? 'agent' : 'buyer');
          setUserRoleState(role);
          setUserProfile({
            name: user.displayName || user.email?.split('@')[0].toUpperCase() || 'Buyer',
            email: user.email || '',
            phone: user.phoneNumber || '+91 99887 76655',
            avatar: role === 'agent'
                ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
                : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
            address: 'Worli, Mumbai, MH'
          });
          handleFirestoreError(e, OperationType.GET, `users/${user.uid}`);
        }
      } else {
        setIsLoggedInState(false);
        setUserRoleState('buyer');
        setUserProfile({
          name: 'Guest User',
          email: 'guest@estatehub.co.in',
          phone: '',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
          address: 'India'
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const setUserRole = (role: UserRole) => {
    setUserRoleState(role);
    addNotification('Role Switched', `Switched role to ${role.toUpperCase()} Dashboard view.`, 'info');
  };

  const logout = () => {
    signOut(auth).catch((error) => {
      console.error("Logout error", error);
    });
    setIsLoggedInState(false);
    setUserRoleState('user');
    setUserProfile({
      name: 'Guest User',
      email: 'guest@estatehub.co.in',
      phone: '',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
      address: 'India'
    });
    addNotification('Logged Out', 'You have been safely signed out of your secure session.', 'info');
  };

  const updateUserProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    addNotification('Profile Updated', 'Your profile details have been successfully saved.', 'success');
  };

  const toggleSaveProperty = (propertyId: string) => {
    const isAlreadySaved = savedPropertyIds.includes(propertyId);
    let updated: string[];
    
    if (isAlreadySaved) {
      updated = savedPropertyIds.filter(id => id !== propertyId);
      addNotification('Removed from Saved', 'Property removed from your saved list.', 'info');
    } else {
      updated = [...savedPropertyIds, propertyId];
      const prop = properties.find(p => p.id === propertyId);
      addNotification('Saved Property', `"${prop?.title || 'Property'}" added to your saved list.`, 'success');
    }
    setSavedPropertyIds(updated);
  };

  const isSaved = (propertyId: string) => {
    return savedPropertyIds.includes(propertyId);
  };

  const addProperty = async (newProp: Omit<Property, 'id' | 'addedDate'>) => {
    const propertyId = `prop-${Date.now()}`;
    const property: Property = {
      ...newProp,
      id: propertyId,
      addedDate: new Date().toISOString().split('T')[0]
    };
    setProperties(prev => [property, ...prev]);
    
    try {
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'properties', propertyId), { ...property });
    } catch (e) {
      console.error("Error writing property to Firestore:", e);
      handleFirestoreError(e, OperationType.WRITE, `properties/${propertyId}`);
    }
    
    addNotification('Listing Created', `"${property.title}" has been listed successfully.`, 'success');
  };

  const updateProperty = async (updatedProp: Property) => {
    setProperties(prev => prev.map(p => p.id === updatedProp.id ? updatedProp : p));
    
    try {
      const { doc, setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'properties', updatedProp.id), { ...updatedProp });
    } catch (e) {
      console.error("Error updating property in Firestore:", e);
      handleFirestoreError(e, OperationType.UPDATE, `properties/${updatedProp.id}`);
    }
    
    addNotification('Listing Updated', `"${updatedProp.title}" details have been updated.`, 'success');
  };

  const deleteProperty = async (propertyId: string) => {
    const prop = properties.find(p => p.id === propertyId);
    setProperties(prev => prev.filter(p => p.id !== propertyId));
    setSavedPropertyIds(prev => prev.filter(id => id !== propertyId));
    
    try {
      const { doc, deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'properties', propertyId));
    } catch (e) {
      console.error("Error deleting property from Firestore:", e);
      handleFirestoreError(e, OperationType.DELETE, `properties/${propertyId}`);
    }
    
    addNotification('Listing Removed', `"${prop?.title || 'Property'}" has been removed.`, 'alert');
  };

  const addBooking = (propertyId: string, date: string, timeSlot: string) => {
    const prop = properties.find(p => p.id === propertyId);
    const agent = initialAgents.find(a => a.id === prop?.agentId) || initialAgents[0];
    
    const newBooking: BookingHistory = {
      id: `book-${Date.now()}`,
      propertyId,
      propertyName: prop?.title || 'Premium Property',
      propertyAddress: prop?.address || 'Premium Address',
      agentName: agent.name,
      bookingDate: date,
      timeSlot,
      status: 'Pending'
    };
    
    setBookings(prev => [newBooking, ...prev]);
    addNotification('Visit Scheduled', `Your visit request for "${newBooking.propertyName}" is scheduled.`, 'success');
  };

  const addInquiry = (propertyId: string, name: string, email: string, phone: string, message: string) => {
    const prop = properties.find(p => p.id === propertyId);
    
    const newInquiry: Inquiry = {
      id: `inq-${Date.now()}`,
      propertyId,
      propertyName: prop?.title || 'Premium Listing',
      clientName: name,
      clientEmail: email,
      clientPhone: phone,
      message,
      date: new Date().toISOString().split('T')[0],
      status: 'New'
    };
    
    setInquiries(prev => [newInquiry, ...prev]);
    addNotification('Inquiry Sent', `Your message regarding "${newInquiry.propertyName}" has been forwarded to the listing agent.`, 'success');
  };

  const addNotification = (title: string, message: string, type: 'info' | 'alert' | 'success') => {
    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      title,
      message,
      date: new Date().toISOString().split('T')[0],
      read: false,
      type
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <AppContext.Provider value={{
      userRole,
      setUserRole,
      isLoggedIn,
      setIsLoggedIn: setIsLoggedInState,
      logout,
      properties,
      agents: initialAgents,
      bookings,
      inquiries,
      notifications,
      savedPropertyIds,
      userProfile,
      updateUserProfile,
      toggleSaveProperty,
      addProperty,
      updateProperty,
      deleteProperty,
      addBooking,
      addInquiry,
      addNotification,
      markNotificationRead,
      clearNotifications,
      isSaved
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
