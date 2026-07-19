import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Property, PropertyType, ListingType, FurnishingStatus, Inquiry } from '../types';
import { 
  Plus, 
  Trash2, 
  Edit, 
  TrendingUp, 
  Layers, 
  Inbox, 
  Calendar, 
  Coins, 
  MapPin,
  User,
  Settings,
  LogOut,
  Star,
  BarChart3,
  Percent,
  CheckCircle2,
  Clock,
  Upload,
  Wifi,
  Shield,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db, storage } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export const AgentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { 
    properties: allProperties, 
    inquiries: allInquiries, 
    bookings: allBookings, 
    addProperty, 
    updateProperty, 
    deleteProperty, 
    addNotification,
    userProfile,
    updateUserProfile,
    logout
  } = useApp();

  const currentAgentId = auth.currentUser?.uid || 'agent-1';

  // Filter listings to include ONLY properties belonging to the current agent
  const properties = allProperties.filter(
    (p) => p.agentId === currentAgentId || (!auth.currentUser && p.agentId === 'agent-1')
  );

  // Filter inquiries related only to the agent's properties
  const inquiries = allInquiries.filter((inq) => {
    const prop = allProperties.find((p) => p.id === inq.propertyId);
    return prop && (prop.agentId === currentAgentId || (!auth.currentUser && prop.agentId === 'agent-1'));
  });

  // Filter bookings related only to the agent's properties
  const bookings = allBookings.filter((b) => {
    const prop = allProperties.find((p) => p.id === b.propertyId);
    return prop && (prop.agentId === currentAgentId || (!auth.currentUser && prop.agentId === 'agent-1'));
  });

  // Selected Tab state matching user requirements
  const [activeTab, setActiveTab] = useState<'dashboard' | 'properties' | 'add' | 'statistics' | 'inquiries' | 'profile' | 'settings'>('dashboard');

  // Editing logic states
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  // State maps for views and inquiries to render in My Properties list
  const getPropertyViews = (p: Property) => {
    const num = parseInt(p.id.replace(/\D/g, '')) || 5;
    return (num * 142) % 1200 + 140;
  };

  const getPropertyInquiriesCount = (p: Property) => {
    const actualInqs = allInquiries.filter(inq => inq.propertyId === p.id).length;
    const num = parseInt(p.id.replace(/\D/g, '')) || 3;
    return actualInqs + ((num * 3) % 8 + 1);
  };

  // Form Fields State divided according to exact requirements:
  
  // 1. Basic Information
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // 2. Property Details
  const [purpose, setPurpose] = useState<ListingType>('Buy');
  const [type, setType] = useState<PropertyType>('Apartment');

  // 3. Address
  const [doorNumber, setDoorNumber] = useState('');
  const [street, setStreet] = useState('');
  const [areaName, setAreaName] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  // 4. Specifications
  const [price, setPrice] = useState<number>(0);
  const [bedrooms, setBedrooms] = useState<number>(2);
  const [bathrooms, setBathrooms] = useState<number>(2);
  const [balconies, setBalconies] = useState<number>(1);
  const [parking, setParking] = useState<boolean>(true);
  const [area, setArea] = useState<number>(1200);
  const [furnished, setFurnished] = useState<FurnishingStatus>('Furnished');

  // 5. Amenities Checkboxes
  const [wifi, setWifi] = useState(false);
  const [lift, setLift] = useState(false);
  const [pool, setPool] = useState(false);
  const [gym, setGym] = useState(false);
  const [garden, setGarden] = useState(false);
  const [security, setSecurity] = useState(false);
  const [cctv, setCctv] = useState(false);
  const [powerBackup, setPowerBackup] = useState(false);

  // 6. Images
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [photosUrls, setPhotosUrls] = useState<string[]>([]);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  // Profile Form States
  const [profileName, setProfileName] = useState(userProfile.name);
  const [profileEmail, setProfileEmail] = useState(userProfile.email);
  const [profilePhone, setProfilePhone] = useState(userProfile.phone);
  const [profileAddress, setProfileAddress] = useState(userProfile.address);
  const [profileCompany, setProfileCompany] = useState(userProfile.companyName || 'EstateHub Elite Brokerage');
  const [profileAvatar, setProfileAvatar] = useState(userProfile.avatar);

  // Settings State
  const [alertEmail, setAlertEmail] = useState(true);
  const [alertSms, setAlertSms] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);
  const [currency, setCurrency] = useState('INR');

  // Local property status updates dictionary for persistence during session
  const [propertyStatuses, setPropertyStatuses] = useState<Record<string, 'Active' | 'Pending' | 'Sold'>>(() => {
    return {
      'prop-1': 'Active',
      'prop-2': 'Pending',
      'prop-3': 'Active',
      'prop-4': 'Sold',
    };
  });

  // Calculate stable metrics
  const totalViews = properties.reduce((sum, p) => sum + getPropertyViews(p), 0);
  const totalInquiries = properties.reduce((sum, p) => sum + getPropertyInquiriesCount(p), 0);

  // Firebase Storage Upload Handlers
  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingThumbnail(true);
    try {
      const storageRef = ref(storage, `properties/thumbnail_${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      setThumbnailUrl(url);
      addNotification('Thumbnail Uploaded', 'Cover photo successfully uploaded to Firebase Storage.', 'success');
    } catch (err: any) {
      console.error("Firebase Storage Thumbnail Upload Error:", err);
      const fallbackUrl = URL.createObjectURL(file as any);
      setThumbnailUrl(fallbackUrl);
      addNotification('Upload Fail', 'Failed to upload to Firebase Storage, using local blob fallback.', 'alert');
    } finally {
      setUploadingThumbnail(false);
    }
  };

  const handlePhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingPhotos(true);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const storageRef = ref(storage, `properties/photo_${Date.now()}_${i}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        const url = await getDownloadURL(snapshot.ref);
        uploadedUrls.push(url);
      }
      setPhotosUrls(prev => [...prev, ...uploadedUrls]);
      addNotification('Images Uploaded', `${uploadedUrls.length} photos successfully uploaded to Firebase Storage.`, 'success');
    } catch (err: any) {
      console.error("Firebase Storage Multi-Upload Error:", err);
      const fallbackUrls = Array.from(files).map(f => URL.createObjectURL(f as any));
      setPhotosUrls(prev => [...prev, ...fallbackUrls]);
      addNotification('Upload Fail', 'Failed to upload to Firebase Storage, using local blob fallbacks.', 'alert');
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !city) return;

    // Compile active amenities checkboxes
    const amenities: string[] = [];
    if (wifi) amenities.push('WiFi');
    if (lift) amenities.push('Lift');
    if (pool) amenities.push('Swimming Pool');
    if (gym) amenities.push('Gym');
    if (garden) amenities.push('Garden');
    if (security) amenities.push('Security');
    if (cctv) amenities.push('CCTV');
    if (powerBackup) amenities.push('Power Backup');

    // Compile compound address
    const fullAddress = `${doorNumber ? doorNumber + ', ' : ''}${street ? street + ', ' : ''}${areaName ? areaName + ', ' : ''}${landmark ? 'Near ' : ''}${landmark ? landmark + ', ' : ''}${city}, ${state || 'Maharashtra'}${pincode ? ' - ' + pincode : ''}`;

    // Compile photo array
    const defaultImage = 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80';
    const images = [thumbnailUrl || defaultImage, ...photosUrls].filter(Boolean);

    await addProperty({
      title,
      type,
      purpose,
      price,
      address: fullAddress,
      city,
      state: state || 'Maharashtra',
      bedrooms,
      bathrooms,
      area,
      parking,
      furnished,
      description,
      longDescription: description,
      images,
      amenities,
      featured: false,
      latest: true,
      yearBuilt: 2026,
      agentId: currentAgentId
    });

    resetForm();
    setActiveTab('properties');
  };

  const handleEditClick = (prop: Property) => {
    setEditingProperty(prop);
    setTitle(prop.title);
    setType(prop.type);
    setPurpose(prop.purpose);
    setPrice(prop.price);
    
    // Address splitting or fallback
    const parts = prop.address.split(',').map(s => s.trim());
    setCity(prop.city || parts[parts.length - 2] || '');
    setState(prop.state || parts[parts.length - 1] || '');
    
    // Fallbacks for the individual address components
    setDoorNumber(parts[0] || '');
    setStreet(parts[1] || '');
    setAreaName(parts[2] || '');
    setLandmark(parts[3] || '');
    setPincode(prop.address.match(/\d{6}/)?.[0] || '');

    setBedrooms(prop.bedrooms);
    setBathrooms(prop.bathrooms);
    setArea(prop.area);
    setParking(prop.parking);
    setFurnished(prop.furnished);
    setDescription(prop.description);
    
    // Images
    setThumbnailUrl(prop.images[0] || '');
    setPhotosUrls(prop.images.slice(1));

    // Amenities
    const am = prop.amenities || [];
    setWifi(am.some(a => ['wifi', 'wi-fi'].includes(a.toLowerCase())));
    setLift(am.some(a => a.toLowerCase() === 'lift'));
    setPool(am.some(a => ['swimming pool', 'pool'].includes(a.toLowerCase())));
    setGym(am.some(a => a.toLowerCase() === 'gym'));
    setGarden(am.some(a => a.toLowerCase() === 'garden'));
    setSecurity(am.some(a => a.toLowerCase() === 'security'));
    setCctv(am.some(a => a.toLowerCase() === 'cctv'));
    setPowerBackup(am.some(a => ['power backup', 'backup'].includes(a.toLowerCase())));

    setActiveTab('add'); // Switch tab to Form view for edit
  };

  const handleUpdateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProperty) return;

    // Compile active amenities checkboxes
    const amenities: string[] = [];
    if (wifi) amenities.push('WiFi');
    if (lift) amenities.push('Lift');
    if (pool) amenities.push('Swimming Pool');
    if (gym) amenities.push('Gym');
    if (garden) amenities.push('Garden');
    if (security) amenities.push('Security');
    if (cctv) amenities.push('CCTV');
    if (powerBackup) amenities.push('Power Backup');

    // Compile compound address
    const fullAddress = `${doorNumber ? doorNumber + ', ' : ''}${street ? street + ', ' : ''}${areaName ? areaName + ', ' : ''}${landmark ? 'Near ' : ''}${landmark ? landmark + ', ' : ''}${city}, ${state || 'Maharashtra'}${pincode ? ' - ' + pincode : ''}`;

    const defaultImage = 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80';
    const images = [thumbnailUrl || defaultImage, ...photosUrls].filter(Boolean);

    await updateProperty({
      ...editingProperty,
      title,
      type,
      purpose,
      price,
      address: fullAddress,
      city,
      state: state || 'Maharashtra',
      bedrooms,
      bathrooms,
      area,
      parking,
      furnished,
      description,
      longDescription: description,
      images,
      amenities
    });

    resetForm();
    setActiveTab('properties');
  };

  const resetForm = () => {
    setEditingProperty(null);
    setTitle('');
    setDescription('');
    setPurpose('Buy');
    setType('Apartment');
    setDoorNumber('');
    setStreet('');
    setAreaName('');
    setLandmark('');
    setCity('');
    setState('');
    setPincode('');
    setPrice(0);
    setBedrooms(2);
    setBathrooms(2);
    setBalconies(1);
    setParking(true);
    setArea(1200);
    setFurnished('Furnished');
    setWifi(false);
    setLift(false);
    setPool(false);
    setGym(false);
    setGarden(false);
    setSecurity(false);
    setCctv(false);
    setPowerBackup(false);
    setThumbnailUrl('');
    setPhotosUrls([]);
  };

  const toggleInquiryStatus = (id: string) => {
    addNotification('Lead Status Logged', `Contacted client for Inquiry reference ${id.toUpperCase()}`, 'success');
  };

  const handleStatusChange = (propertyId: string, status: 'Active' | 'Pending' | 'Sold') => {
    setPropertyStatuses(prev => ({
      ...prev,
      [propertyId]: status
    }));
    addNotification('Status Updated', `Property status updated successfully to ${status.toUpperCase()}`, 'info');
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: profileName,
      email: profileEmail,
      phone: profilePhone,
      address: profileAddress,
      companyName: profileCompany,
      avatar: profileAvatar
    });
    addNotification('Identity Records Updated', 'Profile modifications written successfully.', 'success');
  };

  const handleLogoutAction = () => {
    logout();
    navigate('/agent-login');
  };

  return (
    <div className="bg-[#050505] text-zinc-100 min-h-screen py-10 text-left">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Header section */}
        <div className="pb-6 mb-8 border-b border-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-2xs font-extrabold uppercase text-amber-500 tracking-wider">BROKER OPERATIONS CABINET</span>
            <h1 className="text-2xl font-black text-white tracking-tight sm:text-3xl mt-1 font-display uppercase">Agent Operations</h1>
            <p className="text-xs text-zinc-400 mt-1 font-normal">Manage high-end listings, schedule visitor tours, and process inquiries.</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => { resetForm(); setActiveTab('add'); }}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black px-4 py-2 text-xs font-extrabold shadow-md cursor-pointer transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Property</span>
            </button>
          </div>
        </div>

        {/* Sidebar layouts */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          
          {/* Navigation Sidebar matching requirements */}
          <nav className="lg:col-span-1 bg-zinc-950/40 border border-zinc-850 rounded-3xl p-4 shadow-sm space-y-1">
            <div className="px-4 py-3 border-b border-zinc-900/60 mb-2 flex items-center gap-3">
              <img 
                src={profileAvatar || userProfile.avatar} 
                alt="Broker avatar" 
                className="w-10 h-10 rounded-full object-cover border border-amber-500/30 shrink-0" 
              />
              <div className="min-w-0">
                <h4 className="text-xs font-black text-white truncate">{profileName || userProfile.name}</h4>
                <p className="text-[9px] text-zinc-500 truncate font-mono uppercase">{profileCompany || userProfile.companyName || 'EstateHub Broker'}</p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'dashboard' ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <TrendingUp className="w-4 h-4 shrink-0" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('properties')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'properties' ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>My Properties ({properties.length})</span>
            </button>

            <button
              onClick={() => { if (!editingProperty) resetForm(); setActiveTab('add'); }}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'add' ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{editingProperty ? 'Edit Property' : 'Add Property'}</span>
            </button>

            <button
              onClick={() => setActiveTab('statistics')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'statistics' ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>Property Statistics</span>
            </button>

            <button
              onClick={() => setActiveTab('inquiries')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'inquiries' ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <Inbox className="w-4 h-4 shrink-0" />
              <span>Property Inquiries ({inquiries.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'profile' ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Profile</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'settings' ? 'bg-amber-500 text-black shadow-md' : 'text-zinc-400 hover:bg-zinc-900'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Settings</span>
            </button>

            <button
              onClick={handleLogoutAction}
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold text-rose-500 hover:bg-rose-950/10 hover:text-rose-400 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Logout</span>
            </button>
          </nav>

          {/* Main Console */}
          <main className="lg:col-span-3">
            <AnimatePresence mode="wait">
              
              {/* TAB 1: DASHBOARD OVERVIEW */}
              {activeTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6"
                >
                  {/* Greeting banner */}
                  <div className="bg-gradient-to-r from-zinc-950 to-zinc-900 border border-zinc-850 p-6 rounded-3xl">
                    <h2 className="text-lg font-black text-white font-display uppercase">Greetings, {profileName || userProfile.name}</h2>
                    <p className="text-2xs text-zinc-400 mt-1">Here is a snapshot of your luxury portfolio interactions and buyer queries today.</p>
                  </div>

                  {/* Show cards: Total Properties, Active Listings, Pending Listings, Sold Listings, Total Views, Total Inquiries */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
                      <Layers className="w-5 h-5 text-amber-500 mb-2" />
                      <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">Total Props</span>
                      <h3 className="text-xl font-black text-white mt-1">{properties.length}</h3>
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 mb-2" />
                      <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">Active</span>
                      <h3 className="text-xl font-black text-white mt-1">
                        {properties.filter(p => (propertyStatuses[p.id] || p.status || 'Active') === 'Active').length}
                      </h3>
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
                      <Clock className="w-5 h-5 text-amber-500 mb-2" />
                      <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">Pending</span>
                      <h3 className="text-xl font-black text-white mt-1">
                        {properties.filter(p => (propertyStatuses[p.id] || p.status) === 'Pending').length}
                      </h3>
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
                      <Coins className="w-5 h-5 text-rose-400 mb-2" />
                      <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">Sold</span>
                      <h3 className="text-xl font-black text-white mt-1">
                        {properties.filter(p => (propertyStatuses[p.id] || p.status) === 'Sold').length}
                      </h3>
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
                      <TrendingUp className="w-5 h-5 text-amber-500 mb-2" />
                      <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">Total Views</span>
                      <h3 className="text-xl font-black text-white mt-1">{totalViews}</h3>
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-5 shadow-sm">
                      <Inbox className="w-5 h-5 text-amber-500 mb-2" />
                      <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-wider">Inquiries</span>
                      <h3 className="text-xl font-black text-white mt-1">{totalInquiries}</h3>
                    </div>
                  </div>

                  {/* My Properties Section on Dashboard */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-zinc-900/60">
                      <div>
                        <h3 className="text-base font-black uppercase tracking-tight text-white font-display">My Properties</h3>
                        <p className="text-2xs text-zinc-400">Exclusive listings uploaded by you</p>
                      </div>
                      <button
                        onClick={() => { resetForm(); setActiveTab('add'); }}
                        className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black px-4 py-2 text-xs font-extrabold shadow-md cursor-pointer transition-all active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Property</span>
                      </button>
                    </div>

                    {properties.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-16 px-4 bg-zinc-950/40 border border-zinc-850 rounded-3xl text-center">
                        <Layers className="w-10 h-10 text-zinc-500 mb-2" />
                        <h4 className="text-xs font-bold text-zinc-300">No properties uploaded yet</h4>
                        <p className="text-2xs text-zinc-500 mt-1 font-normal">Click Add Property to publish your first listing.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {properties.map((prop) => {
                          const currentStatus = propertyStatuses[prop.id] || prop.status || 'Active';
                          const views = getPropertyViews(prop);
                          const inquiriesCount = getPropertyInquiriesCount(prop);

                          return (
                            <div key={prop.id} className="bg-zinc-950/40 border border-zinc-850 rounded-3xl overflow-hidden shadow-md hover:border-zinc-700/80 transition-all flex flex-col group relative text-left">
                              {/* Property Image */}
                              <div className="relative h-48 overflow-hidden shrink-0">
                                <img 
                                  src={prop.images[0] || 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80'} 
                                  alt={prop.title} 
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                                />
                                <div className="absolute top-3 right-3">
                                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-3xs font-extrabold uppercase tracking-wider shadow-md ${
                                    currentStatus === 'Active' ? 'bg-emerald-500 text-black' :
                                    currentStatus === 'Pending' ? 'bg-amber-500 text-black' : 'bg-zinc-800 text-zinc-300'
                                  }`}>
                                    {currentStatus}
                                  </span>
                                </div>
                              </div>

                              {/* Property Details */}
                              <div className="p-5 flex-grow flex flex-col justify-between">
                                <div className="space-y-1.5">
                                  <span className="text-[9px] font-extrabold text-amber-500 uppercase tracking-widest block">{prop.type}</span>
                                  <h4 className="text-sm font-black text-white leading-tight line-clamp-1">{prop.title}</h4>
                                  <div className="flex items-center gap-1 text-2xs text-zinc-400">
                                    <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                                    <span className="truncate">{prop.address}</span>
                                  </div>
                                </div>

                                <div className="mt-4 pt-3 border-t border-zinc-900 flex items-center justify-between">
                                  <div>
                                    <span className="text-3xs text-zinc-500 block uppercase font-mono">Price</span>
                                    <span className="text-sm font-black text-white">
                                      {prop.price >= 10000000 
                                        ? `₹${(prop.price / 10000000).toFixed(2)} Cr` 
                                        : prop.price >= 100000 
                                          ? `₹${(prop.price / 100000).toFixed(2)} Lakh` 
                                          : `₹${prop.price.toLocaleString('en-IN')}`}
                                      {prop.purpose === 'Rent' && '/mo'}
                                    </span>
                                  </div>

                                  <div className="flex gap-4 text-right">
                                    <div>
                                      <span className="text-3xs text-zinc-500 block uppercase font-mono">Views</span>
                                      <span className="text-xs font-bold text-zinc-300">{views}</span>
                                    </div>
                                    <div>
                                      <span className="text-3xs text-zinc-500 block uppercase font-mono">Inquiries</span>
                                      <span className="text-xs font-bold text-zinc-300">{inquiriesCount}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Buttons: View, Edit, Delete */}
                                <div className="mt-5 pt-3 border-t border-zinc-900 grid grid-cols-3 gap-2">
                                  <button
                                    onClick={() => navigate(`/properties/${prop.id}`)}
                                    className="flex items-center justify-center gap-1 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 text-3xs font-black uppercase py-2 cursor-pointer transition-all"
                                  >
                                    View
                                  </button>
                                  <button
                                    onClick={() => handleEditClick(prop)}
                                    className="flex items-center justify-center gap-1 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-amber-500/30 hover:bg-amber-500/5 hover:text-amber-500 text-zinc-300 text-3xs font-black uppercase py-2 cursor-pointer transition-all"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => deleteProperty(prop.id)}
                                    className="flex items-center justify-center gap-1 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-rose-500/30 hover:bg-rose-500/5 hover:text-rose-400 text-zinc-300 text-3xs font-black uppercase py-2 cursor-pointer transition-all"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 2: MY PROPERTIES (LISTING DIRECTORY) */}
              {activeTab === 'properties' && (
                <motion.div
                  key="properties"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6"
                >
                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm flex justify-between items-center">
                    <div className="text-left">
                      <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">My Luxury Portfolio Listings ({properties.length})</h3>
                      <p className="text-2xs text-zinc-400 mt-1 font-normal">Update specifications, toggle status parameters, or delete property listings from the active index.</p>
                    </div>
                    <button
                      onClick={() => { resetForm(); setActiveTab('add'); }}
                      className="flex items-center gap-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-black px-4 py-2 text-3xs font-black uppercase cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Add Property
                    </button>
                  </div>

                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[700px] text-xs text-left">
                        <thead>
                          <tr className="bg-zinc-900/60 border-b border-zinc-850 text-zinc-400 font-bold uppercase text-[9px] tracking-wider">
                            <th className="px-5 py-4">Property</th>
                            <th className="px-5 py-4">Listed Specs</th>
                            <th className="px-5 py-4">Views & Leads</th>
                            <th className="px-5 py-4">Status</th>
                            <th className="px-5 py-4">Listed Price</th>
                            <th className="px-5 py-4">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-900">
                          {properties.map((prop) => {
                            const currentStatus = propertyStatuses[prop.id] || prop.status || 'Active';
                            const views = getPropertyViews(prop);
                            const inquiriesCount = getPropertyInquiriesCount(prop);

                            return (
                              <tr key={prop.id} className="hover:bg-zinc-900/30 transition-colors text-left">
                                <td className="px-5 py-4 flex items-center gap-3">
                                  <img src={prop.images[0]} alt="" className="w-12 h-9 rounded-lg object-cover border border-zinc-850 shrink-0" />
                                  <div className="min-w-0">
                                    <h4 className="font-bold text-white line-clamp-1">{prop.title}</h4>
                                    <span className="text-[10px] text-zinc-400 flex items-center gap-0.5 mt-0.5">
                                      <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                                      {prop.city}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-5 py-4 font-semibold text-zinc-300">
                                  {prop.type} • {prop.bedrooms} BHK • {prop.area} sqft
                                </td>
                                <td className="px-5 py-4">
                                  <div className="text-2xs text-zinc-400">
                                    <p><span className="font-bold text-white">{views}</span> views</p>
                                    <p><span className="font-bold text-white">{inquiriesCount}</span> inquiries</p>
                                  </div>
                                </td>
                                <td className="px-5 py-4">
                                  <select
                                    value={currentStatus}
                                    onChange={(e) => handleStatusChange(prop.id, e.target.value as any)}
                                    className={`rounded-lg px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider border focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer bg-zinc-900 text-zinc-200 border-zinc-800`}
                                  >
                                    <option value="Active">🟢 Active</option>
                                    <option value="Pending">🟡 Pending</option>
                                    <option value="Sold">🔴 Sold</option>
                                  </select>
                                </td>
                                <td className="px-5 py-4 font-bold text-white">
                                  {prop.price >= 10000000 
                                    ? `₹${(prop.price / 10000000).toFixed(2)} Cr` 
                                    : prop.price >= 100000 
                                      ? `₹${(prop.price / 100000).toFixed(2)} Lakh` 
                                      : `₹${prop.price.toLocaleString('en-IN')}`}
                                  {prop.purpose === 'Rent' && '/mo'}
                                </td>
                                <td className="px-5 py-4">
                                  <div className="flex gap-1.5">
                                    <button
                                      onClick={() => handleEditClick(prop)}
                                      className="p-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-amber-500 hover:border-amber-500/50 hover:bg-amber-500/10 transition-all cursor-pointer"
                                      title="Edit Specifications"
                                    >
                                      <Edit className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => deleteProperty(prop.id)}
                                      className="p-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10 transition-all cursor-pointer"
                                      title="Delete Listing"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 3: ADD / EDIT PROPERTY FORM */}
              {activeTab === 'add' && (
                <motion.div
                  key="add"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6 text-left"
                >
                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm flex justify-between items-center">
                    <div>
                      <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">
                        {editingProperty ? 'Edit Property Listing' : 'Publish Luxury Listing'}
                      </h3>
                      <p className="text-2xs text-zinc-400 mt-1 font-normal">
                        Introduce or update an elite property inside the curated digital catalog.
                      </p>
                    </div>
                    {editingProperty && (
                      <button 
                        onClick={resetForm}
                        className="rounded-xl border border-zinc-850 px-3 py-1.5 text-3xs font-extrabold uppercase text-amber-500 tracking-wider hover:bg-zinc-900 cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={editingProperty ? handleUpdateListing : handleCreateListing} className="space-y-6">
                    
                    {/* 1. Basic Information */}
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 space-y-4">
                      <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Basic Information</h4>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Property Display Title</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Skyline Heights Penthouse"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Description Summary</label>
                        <textarea
                          rows={4}
                          required
                          placeholder="Provide a detailed, elegant description outlining architectural nuances, layouts, and unique luxury traits of this estate..."
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal resize-none"
                        />
                      </div>
                    </div>

                    {/* 2. Property Details */}
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 space-y-4">
                      <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Property Details</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Listing Intent</label>
                          <select
                            value={purpose}
                            onChange={(e) => setPurpose(e.target.value as ListingType)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-semibold cursor-pointer"
                          >
                            <option value="Buy">For Sale (Buy)</option>
                            <option value="Rent">For Rent</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Property Class</label>
                          <select
                            value={type}
                            onChange={(e) => setType(e.target.value as PropertyType)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-semibold cursor-pointer"
                          >
                            <option value="Apartment">Apartment</option>
                            <option value="Villa">Villa</option>
                            <option value="Independent House">House (Independent)</option>
                            <option value="Commercial">Commercial</option>
                            <option value="Plot">Plot</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* 3. Address */}
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 space-y-4">
                      <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Address</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Door Number</label>
                          <input
                            type="text"
                            placeholder="e.g. Unit 401, Level 4"
                            value={doorNumber}
                            onChange={(e) => setDoorNumber(e.target.value)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5 sm:col-span-1 md:col-span-2">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Street / Road</label>
                          <input
                            type="text"
                            placeholder="e.g. Lodha World Towers Road"
                            value={street}
                            onChange={(e) => setStreet(e.target.value)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Area / Neighborhood</label>
                          <input
                            type="text"
                            placeholder="e.g. Worli"
                            value={areaName}
                            onChange={(e) => setAreaName(e.target.value)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Landmark</label>
                          <input
                            type="text"
                            placeholder="e.g. Opposite Worli Sea Face"
                            value={landmark}
                            onChange={(e) => setLandmark(e.target.value)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">City</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Mumbai"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">State</label>
                          <input
                            type="text"
                            placeholder="e.g. Maharashtra"
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Pincode</label>
                          <input
                            type="text"
                            placeholder="e.g. 400018"
                            value={pincode}
                            onChange={(e) => setPincode(e.target.value)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 4. Specifications */}
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 space-y-4">
                      <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Specifications</h4>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                        <div className="space-y-1.5 col-span-2">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Price (₹ INR)</label>
                          <input
                            type="number"
                            required
                            min={1}
                            placeholder="e.g. 45000000"
                            value={price || ''}
                            onChange={(e) => setPrice(Number(e.target.value))}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Bedrooms</label>
                          <input
                            type="number"
                            required
                            min={0}
                            value={bedrooms}
                            onChange={(e) => setBedrooms(Number(e.target.value))}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Bathrooms</label>
                          <input
                            type="number"
                            required
                            min={0}
                            value={bathrooms}
                            onChange={(e) => setBathrooms(Number(e.target.value))}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Balconies</label>
                          <input
                            type="number"
                            min={0}
                            value={balconies}
                            onChange={(e) => setBalconies(Number(e.target.value))}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Parking</label>
                          <select
                            value={parking ? 'yes' : 'no'}
                            onChange={(e) => setParking(e.target.value === 'yes')}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-semibold cursor-pointer"
                          >
                            <option value="yes">Available</option>
                            <option value="no">None</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Built-Up Area (sqft)</label>
                          <input
                            type="number"
                            required
                            placeholder="e.g. 1800"
                            value={area || ''}
                            onChange={(e) => setArea(Number(e.target.value))}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500 font-normal"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Furnishing Level</label>
                          <select
                            value={furnished}
                            onChange={(e) => setFurnished(e.target.value as FurnishingStatus)}
                            className="w-full rounded-xl border border-zinc-850 bg-zinc-900 px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-semibold cursor-pointer"
                          >
                            <option value="Furnished">Fully Furnished</option>
                            <option value="Semi-Furnished">Semi Furnished</option>
                            <option value="Unfurnished">Unfurnished</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* 5. Amenities Checkboxes */}
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 space-y-4">
                      <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Amenities</h4>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <label className="flex items-center gap-3 p-3 bg-zinc-900/30 border border-zinc-850 rounded-2xl cursor-pointer hover:bg-zinc-900/60 transition-colors">
                          <input
                            type="checkbox"
                            checked={wifi}
                            onChange={(e) => setWifi(e.target.checked)}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                          <span className="text-xs text-zinc-300">WiFi</span>
                        </label>

                        <label className="flex items-center gap-3 p-3 bg-zinc-900/30 border border-zinc-850 rounded-2xl cursor-pointer hover:bg-zinc-900/60 transition-colors">
                          <input
                            type="checkbox"
                            checked={lift}
                            onChange={(e) => setLift(e.target.checked)}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                          <span className="text-xs text-zinc-300">Lift Access</span>
                        </label>

                        <label className="flex items-center gap-3 p-3 bg-zinc-900/30 border border-zinc-850 rounded-2xl cursor-pointer hover:bg-zinc-900/60 transition-colors">
                          <input
                            type="checkbox"
                            checked={pool}
                            onChange={(e) => setPool(e.target.checked)}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                          <span className="text-xs text-zinc-300">Swimming Pool</span>
                        </label>

                        <label className="flex items-center gap-3 p-3 bg-zinc-900/30 border border-zinc-850 rounded-2xl cursor-pointer hover:bg-zinc-900/60 transition-colors">
                          <input
                            type="checkbox"
                            checked={gym}
                            onChange={(e) => setGym(e.target.checked)}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                          <span className="text-xs text-zinc-300">Fitness Gym</span>
                        </label>

                        <label className="flex items-center gap-3 p-3 bg-zinc-900/30 border border-zinc-850 rounded-2xl cursor-pointer hover:bg-zinc-900/60 transition-colors">
                          <input
                            type="checkbox"
                            checked={garden}
                            onChange={(e) => setGarden(e.target.checked)}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                          <span className="text-xs text-zinc-300">Private Garden</span>
                        </label>

                        <label className="flex items-center gap-3 p-3 bg-zinc-900/30 border border-zinc-850 rounded-2xl cursor-pointer hover:bg-zinc-900/60 transition-colors">
                          <input
                            type="checkbox"
                            checked={security}
                            onChange={(e) => setSecurity(e.target.checked)}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                          <span className="text-xs text-zinc-300">24/7 Security</span>
                        </label>

                        <label className="flex items-center gap-3 p-3 bg-zinc-900/30 border border-zinc-850 rounded-2xl cursor-pointer hover:bg-zinc-900/60 transition-colors">
                          <input
                            type="checkbox"
                            checked={cctv}
                            onChange={(e) => setCctv(e.target.checked)}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                          <span className="text-xs text-zinc-300">CCTV Coverage</span>
                        </label>

                        <label className="flex items-center gap-3 p-3 bg-zinc-900/30 border border-zinc-850 rounded-2xl cursor-pointer hover:bg-zinc-900/60 transition-colors">
                          <input
                            type="checkbox"
                            checked={powerBackup}
                            onChange={(e) => setPowerBackup(e.target.checked)}
                            className="w-4 h-4 accent-amber-500 rounded"
                          />
                          <span className="text-xs text-zinc-300">Power Backup</span>
                        </label>
                      </div>
                    </div>

                    {/* 6. Images */}
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 space-y-4">
                      <h4 className="text-xs font-bold text-amber-500 uppercase tracking-widest border-b border-zinc-900 pb-2">Images</h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Thumbnail image upload */}
                        <div className="p-5 bg-zinc-900/30 border border-zinc-850 rounded-2xl space-y-3">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Upload Cover Thumbnail</span>
                          <div className="flex items-center gap-4">
                            <label className="flex-1 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-xl p-4 hover:border-amber-500/50 cursor-pointer hover:bg-zinc-950/40 transition-colors text-center">
                              <Upload className="w-5 h-5 text-zinc-400 mb-1" />
                              <span className="text-3xs text-zinc-400 uppercase font-extrabold">Select File</span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                onChange={handleThumbnailUpload} 
                              />
                            </label>
                            {thumbnailUrl && (
                              <img src={thumbnailUrl} alt="Thumbnail preview" className="w-16 h-12 rounded object-cover border border-zinc-800" />
                            )}
                          </div>
                          {uploadingThumbnail && <p className="text-[10px] text-amber-500 animate-pulse">Uploading cover picture to Firebase Storage...</p>}
                          
                          <div className="space-y-1.5 pt-2">
                            <label className="text-[9px] text-zinc-500 font-extrabold uppercase">Or Paste Cover URL</label>
                            <input
                              type="text"
                              placeholder="https://images.unsplash.com/photo-..."
                              value={thumbnailUrl}
                              onChange={(e) => setThumbnailUrl(e.target.value)}
                              className="w-full rounded-xl border border-zinc-850 bg-zinc-950 px-3 py-2 text-xs focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Multiple photos upload */}
                        <div className="p-5 bg-zinc-900/30 border border-zinc-850 rounded-2xl space-y-3">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Upload Multiple Property Photos</span>
                          <div className="flex items-center gap-4">
                            <label className="flex-1 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-xl p-4 hover:border-amber-500/50 cursor-pointer hover:bg-zinc-950/40 transition-colors text-center">
                              <Plus className="w-5 h-5 text-zinc-400 mb-1" />
                              <span className="text-3xs text-zinc-400 uppercase font-extrabold">Choose Photos</span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                multiple 
                                className="hidden" 
                                onChange={handlePhotosUpload} 
                              />
                            </label>
                            {photosUrls.length > 0 && (
                              <div className="flex gap-1 overflow-x-auto max-w-[120px]">
                                {photosUrls.map((url, idx) => (
                                  <img key={idx} src={url} alt="" className="w-10 h-8 rounded object-cover border border-zinc-800 shrink-0" />
                                ))}
                              </div>
                            )}
                          </div>
                          {uploadingPhotos && <p className="text-[10px] text-amber-500 animate-pulse">Uploading photos to Firebase Storage...</p>}
                          
                          <button
                            type="button"
                            onClick={() => setPhotosUrls([])}
                            className="text-[9px] text-rose-400 hover:underline uppercase font-bold cursor-pointer"
                          >
                            Clear Photo List
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Commit Button */}
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs py-3.5 transition-all shadow-md active:scale-[0.99] cursor-pointer"
                    >
                      <span>{editingProperty ? 'Commit Listing Modifications' : 'Create Live Listing'}</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </form>
                </motion.div>
              )}

              {/* TAB 4: STATISTICS (CHARTS) */}
              {activeTab === 'statistics' && (
                <motion.div
                  key="statistics"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6 text-left"
                >
                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">Property Statistics Terminal</h3>
                    <p className="text-2xs text-zinc-400 mt-1 font-normal font-mono text-left">REAL-TIME PORTFOLIO METRICS AND VISITOR LOGS</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 1. Property Views Chart */}
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4">
                      <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display">Property Views (Past 6 Months)</h4>
                        <TrendingUp className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="h-48 flex items-end justify-between pt-6 gap-3">
                        {[
                          { month: 'Jan', val: 320 },
                          { month: 'Feb', val: 480 },
                          { month: 'Mar', val: 650 },
                          { month: 'Apr', val: 510 },
                          { month: 'May', val: 890 },
                          { month: 'Jun', val: 1200 },
                        ].map((item, idx) => (
                          <div key={idx} className="flex flex-col items-center flex-1 group">
                            <span className="text-[9px] text-amber-500 font-bold mb-1 opacity-0 group-hover:opacity-100 transition-opacity">{item.val}</span>
                            <div 
                              className="w-full bg-amber-500 hover:bg-amber-400 rounded-t-lg transition-all shadow-sm"
                              style={{ height: `${(item.val / 1200) * 120}px` }}
                            />
                            <span className="text-[10px] text-zinc-400 mt-2 font-bold">{item.month}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 2. Buyer Inquiries Chart */}
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4">
                      <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display">Buyer Inquiries Trend</h4>
                        <Inbox className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="h-48 flex items-end justify-between pt-6 gap-3">
                        {[
                          { month: 'Jan', val: 12 },
                          { month: 'Feb', val: 18 },
                          { month: 'Mar', val: 24 },
                          { month: 'Apr', val: 15 },
                          { month: 'May', val: 35 },
                          { month: 'Jun', val: 48 },
                        ].map((item, idx) => (
                          <div key={idx} className="flex flex-col items-center flex-1 group">
                            <span className="text-[9px] text-emerald-400 font-bold mb-1 opacity-0 group-hover:opacity-100 transition-opacity">{item.val}</span>
                            <div 
                              className="w-full bg-emerald-500 hover:bg-emerald-400 rounded-t-lg transition-all shadow-sm"
                              style={{ height: `${(item.val / 50) * 120}px` }}
                            />
                            <span className="text-[10px] text-zinc-400 mt-2 font-bold">{item.month}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 3. Active Listings & 4. Sold Listings distribution */}
                    <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm space-y-4 md:col-span-2">
                      <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white font-display">Listing Distribution Distribution</h4>
                        <Layers className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-4">
                        <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                          <span className="text-3xs font-extrabold uppercase text-emerald-400 tracking-wider">Active Listings</span>
                          <span className="text-3xl font-black text-white mt-2">{properties.filter(p => (propertyStatuses[p.id] || p.status || 'Active') === 'Active').length}</span>
                          <span className="text-[10px] text-zinc-500 mt-1">Properties live on market</span>
                        </div>
                        <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                          <span className="text-3xs font-extrabold uppercase text-amber-500 tracking-wider">Pending Listings</span>
                          <span className="text-3xl font-black text-white mt-2">{properties.filter(p => (propertyStatuses[p.id] || p.status) === 'Pending').length}</span>
                          <span className="text-[10px] text-zinc-500 mt-1">Under offer/inspection stage</span>
                        </div>
                        <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                          <span className="text-3xs font-extrabold uppercase text-rose-400 tracking-wider">Sold Listings</span>
                          <span className="text-3xl font-black text-white mt-2">{properties.filter(p => (propertyStatuses[p.id] || p.status) === 'Sold').length}</span>
                          <span className="text-[10px] text-zinc-500 mt-1">Successfully closed contracts</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 5: PROPERTY INQUIRIES */}
              {activeTab === 'inquiries' && (
                <motion.div
                  key="inquiries"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6 text-left"
                >
                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">Buyer Inquiries</h3>
                    <p className="text-2xs text-zinc-400 mt-1 font-normal">Review incoming form leads and request schedules from interested prospects.</p>
                  </div>

                  {inquiries.length === 0 ? (
                    <div className="p-8 text-center bg-zinc-900/10 border border-zinc-850 rounded-2xl">
                      <p className="text-xs text-zinc-500">No active buyer inquiries registered for your portfolio.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {inquiries.map((inq) => (
                        <div key={inq.id} className="bg-zinc-950/40 border border-zinc-850 rounded-2xl p-6 space-y-4 text-left">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <span className="text-[9px] font-extrabold text-amber-500 uppercase tracking-widest block">PROPERTY LEAD</span>
                              <h4 className="text-sm font-black text-white mt-1">{inq.propertyName}</h4>
                              <div className="mt-2 text-2xs text-zinc-400 space-y-0.5">
                                <p>Prospect: <span className="font-bold text-zinc-200">{inq.clientName}</span></p>
                                <p>Email: <span className="text-zinc-200">{inq.clientEmail}</span></p>
                                <p>Phone: <span className="text-zinc-200">{inq.clientPhone}</span></p>
                              </div>
                            </div>
                            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full font-mono font-bold uppercase">{inq.status}</span>
                          </div>

                          <p className="text-xs text-zinc-300 italic bg-zinc-900/30 p-4 rounded-xl border border-zinc-900">
                            "{inq.message}"
                          </p>

                          <div className="flex justify-between items-center pt-2">
                            <span className="text-[10px] text-zinc-500 font-mono">{inq.date}</span>
                            <button
                              onClick={() => toggleInquiryStatus(inq.id)}
                              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-3xs font-black uppercase cursor-pointer"
                            >
                              Log Action Taken
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* TAB 6: PROFILE SECTION */}
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6 text-left"
                >
                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">Broker Credentials Records</h3>
                    <p className="text-2xs text-zinc-400 mt-1 font-normal">Update public brokerage identities, office addresses, and verified credentials.</p>
                  </div>

                  <form onSubmit={handleProfileSave} className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 sm:p-8 space-y-6">
                    
                    {/* Profile Photo Link / Selector */}
                    <div className="flex flex-col sm:flex-row items-center gap-5 py-4 border-b border-zinc-900">
                      <img src={profileAvatar || userProfile.avatar} alt="Avatar" className="w-16 h-16 rounded-full object-cover border-2 border-amber-500" />
                      <div className="space-y-1.5 flex-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Profile Photo URL</label>
                        <input
                          type="text"
                          value={profileAvatar}
                          onChange={(e) => setProfileAvatar(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900/60 px-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Broker Full Name</label>
                        <input
                          type="text"
                          required
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-4 pr-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Registered Agency Name</label>
                        <input
                          type="text"
                          required
                          value={profileCompany}
                          onChange={(e) => setProfileCompany(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-4 pr-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Email Address (Readonly)</label>
                        <input
                          type="email"
                          disabled
                          value={profileEmail}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900/40 pl-4 pr-4 py-2.5 text-xs text-zinc-500 font-normal cursor-not-allowed"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Direct Hotline Contact</label>
                        <input
                          type="text"
                          required
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value)}
                          className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-4 pr-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Corporate Headquarters Address</label>
                      <input
                        type="text"
                        required
                        value={profileAddress}
                        onChange={(e) => setProfileAddress(e.target.value)}
                        className="w-full rounded-xl border border-zinc-850 bg-zinc-900 pl-4 pr-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-normal"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-xs py-3.5 transition-all shadow-md active:scale-[0.99] cursor-pointer"
                    >
                      <span>Commit Modifications</span>
                      <CheckCircle2 className="w-4 h-4" />
                    </button>

                  </form>
                </motion.div>
              )}

              {/* TAB 7: SETTINGS PANEL */}
              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="space-y-6 text-left"
                >
                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">Dashboard System Preferences</h3>
                    <p className="text-2xs text-zinc-400 mt-1 font-normal">Manage secure session states, alert rules, and layout rendering options.</p>
                  </div>

                  <div className="bg-zinc-950/40 border border-zinc-850 rounded-3xl p-6 sm:p-8 space-y-6">
                    
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Alert Configurations</h4>
                      
                      <label className="flex items-center justify-between p-3.5 bg-zinc-900/30 border border-zinc-900 rounded-2xl cursor-pointer">
                        <div>
                          <p className="text-xs font-bold text-zinc-200">Email Inquiry Notifications</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5">Send alert digest when prospects submit inquiries.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={alertEmail}
                          onChange={(e) => setAlertEmail(e.target.checked)}
                          className="w-4 h-4 accent-amber-500"
                        />
                      </label>

                      <label className="flex items-center justify-between p-3.5 bg-zinc-900/30 border border-zinc-900 rounded-2xl cursor-pointer">
                        <div>
                          <p className="text-xs font-bold text-zinc-200">Direct SMS Tour Alerts</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5">Push real-time SMS whenever buyer schedules physical visit.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={alertSms}
                          onChange={(e) => setAlertSms(e.target.checked)}
                          className="w-4 h-4 accent-amber-500"
                        />
                      </label>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-zinc-900">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">MFA Security Settings</h4>
                      
                      <label className="flex items-center justify-between p-3.5 bg-zinc-900/30 border border-zinc-900 rounded-2xl cursor-pointer">
                        <div>
                          <p className="text-xs font-bold text-zinc-200">Enforce Multi-Factor Access</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5">Require passcode verification during secure session launches.</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={twoFactor}
                          onChange={(e) => {
                            setTwoFactor(e.target.checked);
                            addNotification('MFA Preference Toggled', 'Two-factor configuration saved successfully.', 'info');
                          }}
                          className="w-4 h-4 accent-amber-500"
                        />
                      </label>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-zinc-900">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Currency Render Strategy</h4>
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => { setCurrency('INR'); addNotification('Preference Logged', 'Dashboard currency metrics locked to Indian Rupee (₹)', 'info'); }}
                          className={`flex-1 py-3 text-xs font-bold rounded-xl border transition-all ${currency === 'INR' ? 'bg-amber-500 text-black border-amber-500' : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-850'}`}
                        >
                          Indian Rupee (₹ INR)
                        </button>
                        <button
                          type="button"
                          onClick={() => { setCurrency('USD'); addNotification('Preference Logged', 'Dashboard currency metrics locked to US Dollar ($)', 'info'); }}
                          className={`flex-1 py-3 text-xs font-bold rounded-xl border transition-all ${currency === 'USD' ? 'bg-amber-500 text-black border-amber-500' : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-850'}`}
                        >
                          United States Dollar ($ USD)
                        </button>
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </main>

        </div>

      </div>
    </div>
  );
};
