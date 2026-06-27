import React, { useState, useEffect } from 'react';
import type {
  RealEstateDB,
  PropertyUnit,
  ExplanatoryVideo,
  RepresentativePortfolio,
  DeveloperInfo,
  SiteInfo,
  Inquiry
} from '../db/dbTypes';
import {
  Image,
  Building,
  Video,
  User,
  Briefcase,
  Settings,
  Plus,
  Trash2,
  Save,
  Key,
  LogOut,
  PlusCircle,
  Trash,
  Check,
  X,
  Lock,
  Eye,
  EyeOff,
  Inbox,
  Mail
} from 'lucide-react';

interface AdminPanelProps {
  db: RealEstateDB;
  onSaveDb: (newDb: RealEstateDB) => void;
  isAdmin: boolean;
  onAuthenticate: (passcode: string) => Promise<boolean>;
  onLogout: () => void;
}

const PRESET_BACKGROUNDS = [
  { name: 'Luxury Canyon Villa', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80' },
  { name: 'Skyline Penthouse', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1920&q=80' },
  { name: 'Modern Concrete Minimalist', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80' },
  { name: 'Emerald Velvet Gradient', url: 'linear-gradient(135deg, #090e17 0%, #064e3b 50%, #090e17 100%)' },
  { name: 'Midnight Charcoal Gradient', url: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  db,
  onSaveDb,
  isAdmin,
  onAuthenticate,
  onLogout
}) => {
  const [passcode, setPasscode] = useState('');
  const [showLoginPasscode, setShowLoginPasscode] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<'background' | 'units' | 'videos' | 'rep' | 'developer' | 'site' | 'security' | 'inbox'>('units');
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form States
  const [bgUrl, setBgUrl] = useState(db.backgroundImage);
  const [siteInfo, setSiteInfo] = useState<SiteInfo>({ ...db.siteInfo });
  const [repPortfolio, setRepPortfolio] = useState<RepresentativePortfolio>({ ...db.repPortfolio });
  const [developerInfo, setDeveloperInfo] = useState<DeveloperInfo>({ ...db.developerInfo });
  const [newAchievement, setNewAchievement] = useState('');

  // Passcode Settings States
  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showCurrentPasscode, setShowCurrentPasscode] = useState(false);
  const [showNewPasscode, setShowNewPasscode] = useState(false);
  const [showConfirmPasscode, setShowConfirmPasscode] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');
  const [passcodeSuccess, setPasscodeSuccess] = useState('');

  // Unit addition form
  const [newUnit, setNewUnit] = useState<Omit<PropertyUnit, 'id'>>({
    title: '',
    price: 0,
    location: '',
    bedrooms: 2,
    bathrooms: 2,
    areaSqMt: 1200,
    imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
    description: '',
    status: 'available',
    type: 'apartment'
  });

  // Video addition form
  const [newVideo, setNewVideo] = useState<Omit<ExplanatoryVideo, 'id'>>({
    title: '',
    youtubeId: '',
    description: ''
  });

  const fetchInquiries = async () => {
    if (!isAdmin) return;
    setInquiriesLoading(true);
    try {
      const res = await fetch('/api/inquiries');
      if (res.ok) {
        const data = await res.json();
        setInquiries(data);
      }
    } catch (err) {
      console.error('Failed to fetch inquiries:', err);
    } finally {
      setInquiriesLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchInquiries();
    }
  }, [isAdmin]);

  const handleToggleRead = async (id: number, currentReadStatus: boolean) => {
    try {
      const res = await fetch(`/api/inquiries/${id}/read`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: !currentReadStatus }),
      });
      if (res.ok) {
        setInquiries(prev => prev.map(inq => inq.id === id ? { ...inq, isRead: !currentReadStatus } : inq));
      }
    } catch (err) {
      console.error('Failed to toggle read status:', err);
    }
  };

  const handleDeleteInquiry = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this inquiry?')) {
      try {
        const res = await fetch(`/api/inquiries/${id}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          setInquiries(prev => prev.filter(inq => inq.id !== id));
        }
      } catch (err) {
        console.error('Failed to delete inquiry:', err);
      }
    }
  };

  const unreadCount = inquiries.filter(inq => !inq.isRead).length;

  const handleLogin = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const success = await onAuthenticate(passcode);
    if (!success) {
      setLoginError('Invalid passcode. Check your env settings.');
    } else {
      setLoginError('');
      setPasscode('');
    }
  };

  const triggerSave = (updatedDb: RealEstateDB) => {
    onSaveDb(updatedDb);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  // Background actions
  const saveBackground = () => {
    triggerSave({
      ...db,
      backgroundImage: bgUrl
    });
  };

  // Unit actions
  const handleAddUnit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const unitToAdd: PropertyUnit = {
      ...newUnit,
      id: `unit-${Date.now()}`
    };
    const updatedUnits = [unitToAdd, ...db.units];
    triggerSave({
      ...db,
      units: updatedUnits
    });
    // Reset Form
    setNewUnit({
      title: '',
      price: 0,
      location: '',
      bedrooms: 2,
      bathrooms: 2,
      areaSqMt: 1200,
      imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80',
      description: '',
      status: 'available',
      type: 'apartment'
    });
  };

  const handleDeleteUnit = (id: string) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      const updatedUnits = db.units.filter(u => u.id !== id);
      triggerSave({
        ...db,
        units: updatedUnits
      });
    }
  };

  const handleToggleUnitStatus = (id: string) => {
    const updatedUnits = db.units.map(u => {
      if (u.id === id) {
        return { ...u, status: (u.status === 'available' ? 'sold' : 'available') as 'available' | 'sold' };
      }
      return u;
    });
    triggerSave({
      ...db,
      units: updatedUnits
    });
  };

  // Video actions
  const handleAddVideo = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Extract ID if full youtube URL is provided
    let ytId = newVideo.youtubeId;
    if (ytId.includes('youtube.com') || ytId.includes('youtu.be')) {
      try {
        const urlObj = new URL(ytId);
        if (ytId.includes('youtu.be')) {
          ytId = urlObj.pathname.substring(1);
        } else {
          ytId = urlObj.searchParams.get('v') || '';
        }
      } catch (err) {
        console.error('Failed to parse YouTube URL, using raw input');
      }
    }

    const videoToAdd: ExplanatoryVideo = {
      ...newVideo,
      youtubeId: ytId,
      id: `video-${Date.now()}`
    };

    triggerSave({
      ...db,
      videos: [...db.videos, videoToAdd]
    });

    setNewVideo({ title: '', youtubeId: '', description: '' });
  };

  const handleDeleteVideo = (id: string) => {
    if (window.confirm('Remove this tour video?')) {
      triggerSave({
        ...db,
        videos: db.videos.filter(v => v.id !== id)
      });
    }
  };

  // Portfolio actions
  const savePortfolio = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    triggerSave({
      ...db,
      repPortfolio: repPortfolio
    });
  };

  const handleAddAchievement = () => {
    if (newAchievement.trim()) {
      const updatedAch = [...repPortfolio.achievements, newAchievement.trim()];
      setRepPortfolio({ ...repPortfolio, achievements: updatedAch });
      setNewAchievement('');
    }
  };

  const handleRemoveAchievement = (index: number) => {
    const updatedAch = repPortfolio.achievements.filter((_, idx) => idx !== index);
    setRepPortfolio({ ...repPortfolio, achievements: updatedAch });
  };

  // Developer actions
  const saveDeveloperInfo = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    triggerSave({
      ...db,
      developerInfo: developerInfo
    });
  };

  const handleEditBenefit = (index: number, field: 'title' | 'description', value: string) => {
    const updatedBenefits = developerInfo.benefits.map((b, idx) => {
      if (idx === index) {
        return { ...b, [field]: value };
      }
      return b;
    });
    setDeveloperInfo({
      ...developerInfo,
      benefits: updatedBenefits
    });
  };

  // Site Info actions
  const saveSiteInfo = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    triggerSave({
      ...db,
      siteInfo: siteInfo
    });
  };

  // Change Admin Passcode action
  const handlePasscodeChange = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasscodeError('');
    setPasscodeSuccess('');

    if (newPasscode !== confirmPasscode) {
      setPasscodeError('New passcodes do not match.');
      return;
    }

    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPasscode, newPasscode }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPasscodeSuccess('Passcode updated successfully inside environment file.');
        setCurrentPasscode('');
        setNewPasscode('');
        setConfirmPasscode('');
      } else {
        setPasscodeError(data.error || 'Failed to change passcode.');
      }
    } catch (err) {
      console.error('Error changing passcode:', err);
      setPasscodeError('Network error changing passcode.');
    }
  };

  // Authenticate screen
  if (!isAdmin) {
    return (
      <div className="py-32 px-6 flex items-center justify-center min-h-[80vh]">
        <div className="w-full max-w-[420px] rounded-[24px] p-10 border border-white/8 glass-panel animate-fade-in">
          <div className="flex flex-col items-center text-center mb-8 gap-3">
            <Key size={32} className="text-[#10b981]" />
            <h2 className="text-2xl text-white font-serif">Agent Authentication</h2>
            <p className="text-sm text-slate-400 leading-relaxed">Access the database workspace to manage residences, backgrounds, and content.</p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Passcode</label>
              <div className="relative flex items-center">
                <input
                  type={showLoginPasscode ? "text" : "password"}
                  placeholder="Enter passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="form-control pr-10"
                  required
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPasscode(!showLoginPasscode)}
                  className="absolute right-3 bg-transparent border-none text-slate-400 hover:text-slate-200 transition-colors p-1 flex items-center justify-center cursor-pointer"
                >
                  {showLoginPasscode ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {loginError && <p className="text-[#ef4444] text-xs font-semibold text-center mb-4">{loginError}</p>}

            <button type="submit" className="btn btn-primary w-full">
              Verify & Enter Workspace
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 bg-gradient-to-b from-[#0a0e17] to-[#121824]">
      <div className="container mx-auto px-6 flex flex-col gap-8">

        {/* Workspace Header */}
        <div className="p-6 md:p-8 rounded-[24px] flex flex-col md:flex-row justify-between items-center gap-5 border border-white/8 glass-panel">
          <div>
            <h1 className="text-3xl text-white font-serif mb-1">Brokerage Workspace</h1>
            <p className="text-sm text-slate-400">Manage available property listings, client assets, and media channels.</p>
          </div>

          <div className="flex items-center gap-4">
            {saveSuccess && (
              <div className="flex items-center gap-2 bg-[#10b981]/10 border border-[#10b981] text-[#10b981] px-4 py-2 rounded-xl text-xs font-semibold animate-fade-in">
                <Check size={16} />
                <span>Changes Synced Globally</span>
              </div>
            )}
            <button onClick={onLogout} className="btn btn-secondary flex items-center gap-2 px-4 py-2 text-sm">
              <LogOut size={16} />
              <span>Logout Workspace</span>
            </button>
          </div>
        </div>

        {/* Tab Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">

          {/* Tab Sidebar */}
          <div className="rounded-[24px] p-5 flex flex-col gap-2 h-fit border border-white/8 glass-panel">
            <button
              onClick={() => setActiveTab('units')}
              className={`w-full px-4 py-3 rounded-xl bg-transparent border-none text-slate-400 cursor-pointer flex items-center gap-3 text-sm font-medium text-left transition-all duration-200 ${activeTab === 'units' ? 'bg-[#10b981]/10 text-[#10b981] font-semibold' : ''
                }`}
            >
              <Building size={18} />
              <span>Available Residences</span>
            </button>

            <button
              onClick={() => setActiveTab('background')}
              className={`w-full px-4 py-3 rounded-xl bg-transparent border-none text-slate-400 cursor-pointer flex items-center gap-3 text-sm font-medium text-left transition-all duration-200 ${activeTab === 'background' ? 'bg-[#10b981]/10 text-[#10b981] font-semibold' : ''
                }`}
            >
              <Image size={18} />
              <span>Website Background</span>
            </button>

            <button
              onClick={() => setActiveTab('videos')}
              className={`w-full px-4 py-3 rounded-xl bg-transparent border-none text-slate-400 cursor-pointer flex items-center gap-3 text-sm font-medium text-left transition-all duration-200 ${activeTab === 'videos' ? 'bg-[#10b981]/10 text-[#10b981] font-semibold' : ''
                }`}
            >
              <Video size={18} />
              <span>Explanatory Videos</span>
            </button>

            <button
              onClick={() => setActiveTab('rep')}
              className={`w-full px-4 py-3 rounded-xl bg-transparent border-none text-slate-400 cursor-pointer flex items-center gap-3 text-sm font-medium text-left transition-all duration-200 ${activeTab === 'rep' ? 'bg-[#10b981]/10 text-[#10b981] font-semibold' : ''
                }`}
            >
              <User size={18} />
              <span>Broker Portfolio</span>
            </button>

            <button
              onClick={() => setActiveTab('developer')}
              className={`w-full px-4 py-3 rounded-xl bg-transparent border-none text-slate-400 cursor-pointer flex items-center gap-3 text-sm font-medium text-left transition-all duration-200 ${activeTab === 'developer' ? 'bg-[#10b981]/10 text-[#10b981] font-semibold' : ''
                }`}
            >
              <Briefcase size={18} />
              <span>Developer Benefits</span>
            </button>

            <button
              onClick={() => setActiveTab('site')}
              className={`w-full px-4 py-3 rounded-xl bg-transparent border-none text-slate-400 cursor-pointer flex items-center gap-3 text-sm font-medium text-left transition-all duration-200 ${activeTab === 'site' ? 'bg-[#10b981]/10 text-[#10b981] font-semibold' : ''
                }`}
            >
              <Settings size={18} />
              <span>Site Information</span>
            </button>

            <button
              onClick={() => setActiveTab('inbox')}
              className={`w-full px-4 py-3 rounded-xl bg-transparent border-none text-slate-400 cursor-pointer flex items-center justify-between text-sm font-medium text-left transition-all duration-200 ${activeTab === 'inbox' ? 'bg-[#10b981]/10 text-[#10b981] font-semibold' : ''
                }`}
            >
              <div className="flex items-center gap-3">
                <Inbox size={18} />
                <span>Inquiry Inbox</span>
              </div>
              {unreadCount > 0 && (
                <span className="bg-[#ef4444] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`w-full px-4 py-3 rounded-xl bg-transparent border-none text-slate-400 cursor-pointer flex items-center gap-3 text-sm font-medium text-left transition-all duration-200 ${activeTab === 'security' ? 'bg-[#10b981]/10 text-[#10b981] font-semibold' : ''
                }`}
            >
              <Lock size={18} />
              <span>Passcode Security</span>
            </button>
          </div>

          {/* Tab Content Window */}
          <div className="rounded-[24px] p-6 md:p-8 border border-white/8 glass-panel">

            {/* 1. BACKGROUND MANAGER */}
            {activeTab === 'background' && (
              <div className="flex flex-col gap-6 animate-fade-in">
                <div className="border-b border-white/5 pb-5">
                  <h3 className="text-xl text-white mb-1.5 font-semibold">Website Hero Background</h3>
                  <p className="text-sm text-slate-400 font-normal">Change the wallpaper displayed on the main page. Supports image URLs or custom CSS gradients.</p>
                </div>

                <div className="flex flex-col gap-5">
                  <div className="form-group">
                    <label className="form-label">Background Source (URL or Gradient CSS)</label>
                    <input
                      type="text"
                      value={bgUrl}
                      onChange={(e) => setBgUrl(e.target.value)}
                      placeholder="Enter Image URL or linear-gradient(...)"
                      className="form-control"
                    />
                  </div>

                  {/* Curated Presets */}
                  <div className="mt-2.5">
                    <span className="text-xs font-medium text-slate-400 block mb-2.5">Curated Presets:</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                      {PRESET_BACKGROUNDS.map((preset) => (
                        <button
                          key={preset.name}
                          onClick={() => setBgUrl(preset.url)}
                          className="bg-[#0a0e17]/50 border rounded-xl p-2 cursor-pointer flex flex-col items-center gap-1.5 transition-all duration-200 hover:border-[#10b981]/20"
                          style={{
                            borderColor: bgUrl === preset.url ? '#10b981' : 'rgba(255, 255, 255, 0.08)'
                          }}
                        >
                          <div
                            className="w-full h-15 rounded-lg"
                            style={{
                              background: preset.url.startsWith('http') ? `url("${preset.url}") center/cover` : preset.url
                            }}
                          />
                          <span className="text-[11px] text-slate-400 font-medium text-center">{preset.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <span className="text-xs font-medium text-slate-400 block mb-2.5">Live Render Preview (Hero Area)</span>
                    <div
                      className="h-36 rounded-2xl flex flex-col justify-center items-center text-white p-5 border border-white/5 bg-cover bg-center bg-no-repeat"
                      style={{
                        background: bgUrl.startsWith('linear-gradient') ? bgUrl : `linear-gradient(rgba(10, 14, 23, 0.4), rgba(10, 14, 23, 0.85)), url("${bgUrl}") center/cover`
                      }}
                    >
                      <h2 className="serif-font text-2xl" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>{db.siteInfo.title}</h2>
                      <p className="text-[12px] text-slate-400">{db.siteInfo.tagline}</p>
                    </div>
                  </div>

                  <button onClick={saveBackground} className="self-start mt-2.5 py-3 px-6 text-sm flex items-center gap-2 btn btn-primary">
                    <Save size={16} />
                    <span>Apply Background Settings</span>
                  </button>
                </div>
              </div>
            )}

            {/* 2. PROPERTY UNIT MANAGER */}
            {activeTab === 'units' && (
              <div className="flex flex-col gap-6 animate-fade-in">
                <div className="border-b border-white/5 pb-5">
                  <h3 className="text-xl text-white mb-1.5 font-semibold">Residence Catalog</h3>
                  <p className="text-sm text-slate-400">Add available apartments, villas, and penthouses, and remove sold listings.</p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_1fr] gap-8">

                  {/* Add Unit Form */}
                  <div className="flex flex-col gap-4 xl:pr-6 xl:border-r xl:border-white/5">
                    <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-wider">Add New Property</h4>

                    <form onSubmit={handleAddUnit} className="flex flex-col gap-4">
                      <div className="form-group">
                        <label className="form-label">Residence Title</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. The Sapphire Duplex"
                          value={newUnit.title}
                          onChange={(e) => setNewUnit({ ...newUnit, title: e.target.value })}
                          className="form-control"
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Price (EGP)</label>
                          <input
                            type="number"
                            required
                            placeholder="e.g. 1250000"
                            value={newUnit.price || ''}
                            onChange={(e) => setNewUnit({ ...newUnit, price: Number(e.target.value) })}
                            className="form-control"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Location / Neighborhood</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Sunset Blvd, LA"
                            value={newUnit.location}
                            onChange={(e) => setNewUnit({ ...newUnit, location: e.target.value })}
                            className="form-control"
                          />
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Residence Type</label>
                          <select
                            value={newUnit.type}
                            onChange={(e) => setNewUnit({ ...newUnit, type: e.target.value as any })}
                            className="form-control bg-[#0a0e17] text-white"
                          >
                            <option value="apartment">Apartment</option>
                            <option value="villa">Villa</option>
                            <option value="penthouse">Penthouse</option>
                            <option value="townhouse">Townhouse</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Availability Status</label>
                          <select
                            value={newUnit.status}
                            onChange={(e) => setNewUnit({ ...newUnit, status: e.target.value as any })}
                            className="form-control bg-[#0a0e17] text-white"
                          >
                            <option value="available">Available</option>
                            <option value="sold">Sold</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="form-group">
                          <label className="form-label">Beds</label>
                          <input
                            type="number"
                            required
                            value={newUnit.bedrooms}
                            onChange={(e) => setNewUnit({ ...newUnit, bedrooms: Number(e.target.value) })}
                            className="form-control"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Baths</label>
                          <input
                            type="number"
                            required
                            value={newUnit.bathrooms}
                            onChange={(e) => setNewUnit({ ...newUnit, bathrooms: Number(e.target.value) })}
                            className="form-control"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Area (SqMt)</label>
                          <input
                            type="number"
                            required
                            value={newUnit.areaSqMt}
                            onChange={(e) => setNewUnit({ ...newUnit, areaSqMt: Number(e.target.value) })}
                            className="form-control"
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Image URL</label>
                        <input
                          type="text"
                          required
                          value={newUnit.imageUrl}
                          onChange={(e) => setNewUnit({ ...newUnit, imageUrl: e.target.value })}
                          className="form-control"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Architectural / Sales Description</label>
                        <textarea
                          rows={3}
                          required
                          placeholder="Highlight key design values, appliance specs, window vistas..."
                          value={newUnit.description}
                          onChange={(e) => setNewUnit({ ...newUnit, description: e.target.value })}
                          className="form-control resize-none"
                        />
                      </div>

                      <button type="submit" className="btn btn-primary w-full flex items-center justify-center gap-2">
                        <PlusCircle size={16} />
                        <span>Insert Listing into Catalog</span>
                      </button>
                    </form>
                  </div>

                  {/* Listings Inventory Table/List */}
                  <div className="flex flex-col gap-4">
                    <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-wider">Active Catalog Inventory ({db.units.length})</h4>

                    <div className="flex flex-col gap-4 max-h-[650px] overflow-y-auto pr-2">
                      {db.units.map((unit) => (
                        <div key={unit.id} className="flex gap-4 p-4 rounded-2xl items-center border border-white/4 glass-panel">
                          <img src={unit.imageUrl} alt={unit.title} className="w-[70px] h-[70px] rounded-xl object-cover flex-shrink-0" />
                          <div className="flex-grow flex flex-col gap-1">
                            <div className="flex justify-between items-center">
                              <h5 className="text-sm font-semibold text-white">{unit.title}</h5>
                              <span
                                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                                style={{
                                  backgroundColor: unit.status === 'sold' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                                  color: unit.status === 'sold' ? '#ef4444' : '#10b981',
                                }}
                              >
                                {unit.status.toUpperCase()}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400">
                              {unit.location} • EGP {unit.price.toLocaleString()}
                            </p>
                            <div className="flex items-center gap-3 mt-1.5">
                              <button
                                onClick={() => handleToggleUnitStatus(unit.id)}
                                className="px-2.5 py-1 text-[11px] btn btn-secondary"
                              >
                                {unit.status === 'available' ? 'Mark Sold' : 'Mark Available'}
                              </button>
                              <button
                                onClick={() => handleDeleteUnit(unit.id)}
                                className="bg-transparent border-none text-slate-500 cursor-pointer transition-colors hover:text-red-500 p-1 flex items-center justify-center"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 3. VIDEO MANAGER */}
            {activeTab === 'videos' && (
              <div className="flex flex-col gap-6 animate-fade-in">
                <div className="border-b border-white/5 pb-5">
                  <h3 className="text-xl text-white mb-1.5 font-semibold">YouTube Video Tours</h3>
                  <p className="text-sm text-slate-400">Add project walkthrough videos or architectural guideline guides.</p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_1fr] gap-8">

                  {/* Add Video Form */}
                  <div className="flex flex-col gap-4 xl:pr-6 xl:border-r xl:border-white/5">
                    <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-wider">Publish Video</h4>
                    <form onSubmit={handleAddVideo} className="flex flex-col gap-4">
                      <div className="form-group">
                        <label className="form-label">Video Title</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Walkthrough of Penthouse 48"
                          value={newVideo.title}
                          onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                          className="form-control"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">YouTube URL or Video ID</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                          value={newVideo.youtubeId}
                          onChange={(e) => setNewVideo({ ...newVideo, youtubeId: e.target.value })}
                          className="form-control"
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Short Description</label>
                        <textarea
                          rows={3}
                          required
                          placeholder="Explain what viewers will see in this walkthrough..."
                          value={newVideo.description}
                          onChange={(e) => setNewVideo({ ...newVideo, description: e.target.value })}
                          className="form-control resize-none"
                        />
                      </div>

                      <button type="submit" className="btn btn-primary w-full flex items-center justify-center gap-2">
                        <PlusCircle size={16} />
                        <span>Publish Video Tour</span>
                      </button>
                    </form>
                  </div>

                  {/* Video List */}
                  <div className="flex flex-col gap-4">
                    <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-wider">Published Videos ({db.videos.length})</h4>
                    <div className="flex flex-col gap-4 max-h-[650px] overflow-y-auto pr-2">
                      {db.videos.map((vid) => (
                        <div key={vid.id} className="flex gap-4 p-4 rounded-2xl items-center border border-white/4 glass-panel">
                          <img
                            src={`https://img.youtube.com/vi/${vid.youtubeId}/mqdefault.jpg`}
                            alt={vid.title}
                            className="w-[70px] h-[70px] rounded-xl object-cover flex-shrink-0"
                          />
                          <div className="flex-grow flex flex-col gap-1">
                            <h5 className="text-sm font-semibold text-white">{vid.title}</h5>
                            <p className="text-xs text-slate-400 truncate">ID: {vid.youtubeId}</p>
                            <button
                              onClick={() => handleDeleteVideo(vid.id)}
                              className="py-1.5 px-3 text-xs flex items-center gap-1.5 btn btn-danger self-start mt-1"
                            >
                              <Trash size={14} />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 4. BROKER PORTFOLIO EDITOR */}
            {activeTab === 'rep' && (
              <div className="flex flex-col gap-6 animate-fade-in">
                <div className="border-b border-white/5 pb-5">
                  <h3 className="text-xl text-white mb-1.5 font-semibold">Sales Representative Portfolio</h3>
                  <p className="text-sm text-slate-400">Customize the stats, achievements, and biography explaining "Why Deal With Me".</p>
                </div>

                <form onSubmit={savePortfolio} className="flex flex-col gap-5">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Broker Name</label>
                      <input
                        type="text"
                        required
                        value={repPortfolio.name}
                        onChange={(e) => setRepPortfolio({ ...repPortfolio, name: e.target.value })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Job Title</label>
                      <input
                        type="text"
                        required
                        value={repPortfolio.title}
                        onChange={(e) => setRepPortfolio({ ...repPortfolio, title: e.target.value })}
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Photo URL</label>
                      <input
                        type="text"
                        required
                        value={repPortfolio.photoUrl}
                        onChange={(e) => setRepPortfolio({ ...repPortfolio, photoUrl: e.target.value })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input
                        type="email"
                        required
                        value={repPortfolio.email}
                        onChange={(e) => setRepPortfolio({ ...repPortfolio, email: e.target.value })}
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input
                        type="text"
                        required
                        value={repPortfolio.phone}
                        onChange={(e) => setRepPortfolio({ ...repPortfolio, phone: e.target.value })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">WhatsApp ID (numbers only)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 15557891024"
                        value={repPortfolio.whatsapp}
                        onChange={(e) => setRepPortfolio({ ...repPortfolio, whatsapp: e.target.value })}
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="form-group">
                      <label className="form-label">Years of Experience</label>
                      <input
                        type="number"
                        required
                        value={repPortfolio.experienceYears}
                        onChange={(e) => setRepPortfolio({ ...repPortfolio, experienceYears: Number(e.target.value) })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Units Sold (Count)</label>
                      <input
                        type="number"
                        required
                        value={repPortfolio.unitsSold}
                        onChange={(e) => setRepPortfolio({ ...repPortfolio, unitsSold: Number(e.target.value) })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Active Listings</label>
                      <input
                        type="number"
                        required
                        value={repPortfolio.activeListingsCount}
                        onChange={(e) => setRepPortfolio({ ...repPortfolio, activeListingsCount: Number(e.target.value) })}
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Biography Statement</label>
                    <textarea
                      rows={4}
                      required
                      value={repPortfolio.bio}
                      onChange={(e) => setRepPortfolio({ ...repPortfolio, bio: e.target.value })}
                      className="form-control resize-none"
                    />
                  </div>

                  {/* Accolades List builder */}
                  <div className="flex flex-col gap-2.5">
                    <label className="form-label">Honors & Accreditations</label>

                    <div className="flex gap-2.5">
                      <input
                        type="text"
                        placeholder="Add accolade or title..."
                        value={newAchievement}
                        onChange={(e) => setNewAchievement(e.target.value)}
                        className="form-control flex-grow"
                      />
                      <button
                        type="button"
                        onClick={handleAddAchievement}
                        className="btn btn-secondary p-3"
                      >
                        <Plus size={18} />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-2">
                      {repPortfolio.achievements.map((ach, idx) => (
                        <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/6 text-slate-300 text-xs glass-panel">
                          <span>{ach}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveAchievement(idx)}
                            className="bg-transparent border-none text-slate-500 cursor-pointer flex items-center justify-center p-0.5 hover:text-red-500"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button type="submit" className="self-start mt-2.5 py-3 px-6 text-sm flex items-center gap-2 btn btn-primary">
                    <Save size={16} />
                    <span>Save Portfolio Changes</span>
                  </button>
                </form>
              </div>
            )}

            {/* 5. DEVELOPER BENEFITS EDITOR */}
            {activeTab === 'developer' && (
              <div className="flex flex-col gap-6 animate-fade-in">
                <div className="border-b border-white/5 pb-5">
                  <h3 className="text-xl text-white mb-1.5 font-semibold">Developer Profile & Benefits</h3>
                  <p className="text-sm text-slate-400">Define company values and advantages showing "Why Deal With the Developer".</p>
                </div>

                <form onSubmit={saveDeveloperInfo} className="flex flex-col gap-5">
                  <div className="form-group">
                    <label className="form-label">Developer Company Name</label>
                    <input
                      type="text"
                      required
                      value={developerInfo.companyName}
                      onChange={(e) => setDeveloperInfo({ ...developerInfo, companyName: e.target.value })}
                      className="form-control"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Developer Track Record Statement</label>
                    <textarea
                      rows={3}
                      required
                      value={developerInfo.description}
                      onChange={(e) => setDeveloperInfo({ ...developerInfo, description: e.target.value })}
                      className="form-control resize-none"
                    />
                  </div>

                  {/* Inline editor for the 4 core benefits */}
                  <div className="flex flex-col gap-4 mt-2.5">
                    <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-wider">Developer Advantage Core Values</h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {developerInfo.benefits.map((benefit, idx) => (
                        <div key={benefit.id} className="p-5 rounded-2xl border border-white/4 glass-panel flex flex-col gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-[#10b981] uppercase">Advantage #{idx + 1} ({benefit.iconName})</span>
                          </div>

                          <div className="form-group mb-0">
                            <input
                              type="text"
                              value={benefit.title}
                              onChange={(e) => handleEditBenefit(idx, 'title', e.target.value)}
                              className="form-control"
                              placeholder="Advantage Title"
                              required
                            />
                          </div>

                          <div className="form-group mb-0">
                            <textarea
                              rows={3}
                              value={benefit.description}
                              onChange={(e) => handleEditBenefit(idx, 'description', e.target.value)}
                              className="form-control resize-none text-[13px]"
                              placeholder="Advantage Description Statement"
                              required
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button type="submit" className="self-start mt-2.5 py-3 px-6 text-sm flex items-center gap-2 btn btn-primary">
                    <Save size={16} />
                    <span>Save Developer Information</span>
                  </button>
                </form>
              </div>
            )}

            {/* 6. SITE DETAILS EDITOR */}
            {activeTab === 'site' && (
              <div className="flex flex-col gap-6 animate-fade-in">
                <div className="border-b border-white/5 pb-5">
                  <h3 className="text-xl text-white mb-1.5 font-semibold">Website Context Settings</h3>
                  <p className="text-sm text-slate-400">Customize navigation text, titles, support contact data, and address listings.</p>
                </div>

                <form onSubmit={saveSiteInfo} className="flex flex-col gap-5">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Header Logo Brand Text</label>
                      <input
                        type="text"
                        required
                        value={siteInfo.logoText}
                        onChange={(e) => setSiteInfo({ ...siteInfo, logoText: e.target.value })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Hero Area Title Header</label>
                      <input
                        type="text"
                        required
                        value={siteInfo.title}
                        onChange={(e) => setSiteInfo({ ...siteInfo, title: e.target.value })}
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Inquiry Phone Contact</label>
                      <input
                        type="text"
                        required
                        value={siteInfo.phone}
                        onChange={(e) => setSiteInfo({ ...siteInfo, phone: e.target.value })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">WhatsApp Contact Number</label>
                      <input
                        type="text"
                        required
                        value={siteInfo.whatsapp || ''}
                        onChange={(e) => setSiteInfo({ ...siteInfo, whatsapp: e.target.value })}
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Support Email Address</label>
                      <input
                        type="email"
                        required
                        value={siteInfo.email}
                        onChange={(e) => setSiteInfo({ ...siteInfo, email: e.target.value })}
                        className="form-control"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Physical Office Location</label>
                      <input
                        type="text"
                        required
                        value={siteInfo.address}
                        onChange={(e) => setSiteInfo({ ...siteInfo, address: e.target.value })}
                        className="form-control"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Brokerage Working Hours</label>
                      <input
                        type="text"
                        required
                        value={siteInfo.workingHours}
                        onChange={(e) => setSiteInfo({ ...siteInfo, workingHours: e.target.value })}
                        className="form-control"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Company Tagline statement</label>
                      <input
                        type="text"
                        required
                        value={siteInfo.tagline}
                        onChange={(e) => setSiteInfo({ ...siteInfo, tagline: e.target.value })}
                        className="form-control"
                      />
                    </div>
                  </div>


                  <button type="submit" className="self-start mt-2.5 py-3 px-6 text-sm flex items-center gap-2 btn btn-primary">
                    <Save size={16} />
                    <span>Save Site Settings</span>
                  </button>
                </form>
              </div>
            )}

            {/* 8. INQUIRY INBOX MANAGER */}
            {activeTab === 'inbox' && (
              <div className="flex flex-col gap-6 animate-fade-in">
                <div className="border-b border-white/5 pb-5 flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <h3 className="text-xl text-white mb-1.5 font-semibold">Customer Inquiry Inbox</h3>
                    <p className="text-sm text-slate-400 font-normal">Manage client inquiries submitted from property listings.</p>
                  </div>
                  <button
                    onClick={fetchInquiries}
                    className="py-2 px-4 text-xs font-semibold btn btn-secondary flex items-center gap-1.5"
                  >
                    Refresh
                  </button>
                </div>

                {inquiriesLoading ? (
                  <div className="text-center py-20 text-slate-400">Loading inquiries...</div>
                ) : inquiries.length === 0 ? (
                  <div className="text-center py-20 text-slate-500 border border-dashed border-white/10 rounded-2xl">
                    <Inbox size={48} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-base font-semibold text-slate-300">No inquiries found</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-[280px] mx-auto">When clients submit interest in featured properties, they will appear here.</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5 max-h-[800px] overflow-y-auto pr-2">
                    {inquiries.map((inq) => {
                      const cleanPhone = inq.customerPhone.replace(/\D/g, '');
                      return (
                        <div
                          key={inq.id}
                          className={`p-6 rounded-2xl border flex flex-col gap-5 transition-all duration-200 ${
                            inq.isRead
                              ? 'bg-[#0f172a]/30 border-white/5'
                              : 'bg-[#10b981]/5 border-[#10b981]/25 relative shadow-lg'
                          }`}
                        >
                          {!inq.isRead && (
                            <span className="absolute top-4 right-4 w-2.5 h-2.5 rounded-full bg-[#10b981]" title="New unread message" />
                          )}
                          
                          <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-6">
                            
                            {/* Client & Message Details */}
                            <div className="flex flex-col gap-3.5">
                              <div>
                                <h4 className="text-base font-bold text-white mb-0.5">{inq.customerName}</h4>
                                <p className="text-xs text-slate-500">
                                  Received {new Date(inq.createdAt).toLocaleString()}
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-x-5 gap-y-2.5 text-xs text-slate-300 border-y border-white/5 py-3">
                                <a href={`mailto:${inq.customerEmail}`} className="flex items-center gap-1.5 text-slate-300 hover:text-[#10b981] transition-colors no-underline">
                                  <Mail size={14} className="text-slate-400" />
                                  <span>{inq.customerEmail}</span>
                                </a>
                                <a href={`tel:${inq.customerPhone}`} className="flex items-center gap-1.5 text-slate-300 hover:text-[#10b981] transition-colors no-underline">
                                  <Building size={14} className="text-slate-400" />
                                  <span>{inq.customerPhone}</span>
                                </a>
                              </div>

                              <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                                <span className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wider">Client Message</span>
                                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{inq.customerMessage || "No additional message details specified by customer."}</p>
                              </div>
                            </div>

                            {/* Property Reference Details */}
                            {inq.propertyTitle && (
                              <div className="bg-[#0f172a]/60 border border-white/5 rounded-xl p-4 flex gap-4 h-fit items-center">
                                {inq.propertyImage && (
                                  <img
                                    src={inq.propertyImage}
                                    alt={inq.propertyTitle}
                                    className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                                  />
                                )}
                                <div className="flex-grow min-w-0">
                                  <span className="text-[9px] bg-[#10b981]/15 text-[#10b981] font-bold px-2 py-0.5 rounded-full inline-block mb-1.5">PROPERTY INTEREST</span>
                                  <h5 className="text-sm font-bold text-white truncate mb-0.5">{inq.propertyTitle}</h5>
                                  <p className="text-xs text-[#10b981] font-bold">
                                    {new Intl.NumberFormat('en-US', {
                                      style: 'currency',
                                      currency: 'EGP',
                                      maximumFractionDigits: 0
                                    }).format(inq.propertyPrice)}
                                  </p>
                                </div>
                              </div>
                            )}

                          </div>

                          {/* Actions Panel */}
                          <div className="flex items-center justify-between border-t border-white/5 pt-4">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => handleToggleRead(inq.id, inq.isRead)}
                                className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                                  inq.isRead
                                    ? 'bg-transparent border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20'
                                    : 'bg-[#10b981]/10 border-[#10b981]/30 text-[#10b981] hover:bg-[#10b981]/20'
                                }`}
                              >
                                {inq.isRead ? 'Mark Unread' : 'Mark Read'}
                              </button>
                              <button
                                onClick={() => handleDeleteInquiry(inq.id)}
                                className="bg-transparent border-none text-slate-500 hover:text-red-500 cursor-pointer transition-colors p-1.5 flex items-center justify-center rounded-lg"
                                title="Delete Inquiry"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                            
                            <div className="flex gap-2.5">
                              <a
                                href={`mailto:${inq.customerEmail}?subject=Regarding your inquiry for ${inq.propertyTitle}`}
                                className="py-1.5 px-3 rounded-lg text-xs font-semibold btn btn-secondary flex items-center gap-1.5 no-underline"
                              >
                                <span>Email Reply</span>
                              </a>
                              {cleanPhone && (
                                <a
                                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hello ${inq.customerName}, regarding your inquiry for "${inq.propertyTitle}"...`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="py-1.5 px-3 rounded-lg text-xs font-semibold btn btn-primary flex items-center gap-1.5 no-underline"
                                >
                                  <span>WhatsApp Reply</span>
                                </a>
                              )}
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 7. PASSCODE SECURITY EDITOR */}
            {activeTab === 'security' && (
              <div className="flex flex-col gap-6 animate-fade-in">
                <div className="border-b border-white/5 pb-5">
                  <h3 className="text-xl text-white mb-1.5 font-semibold">Passcode Security Settings</h3>
                  <p className="text-sm text-slate-400">Update the workspace access passcode. This will write the new value directly to the secured env file on the server.</p>
                </div>

                <form onSubmit={handlePasscodeChange} className="flex flex-col gap-5 max-w-[420px]">
                  <div className="form-group">
                    <label className="form-label">Current Passcode</label>
                    <div className="relative flex items-center">
                      <input
                        type={showCurrentPasscode ? "text" : "password"}
                        required
                        placeholder="Enter current passcode"
                        value={currentPasscode}
                        onChange={(e) => setCurrentPasscode(e.target.value)}
                        className="form-control pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPasscode(!showCurrentPasscode)}
                        className="absolute right-3 bg-transparent border-none text-slate-400 hover:text-slate-200 transition-colors p-1 flex items-center justify-center cursor-pointer"
                      >
                        {showCurrentPasscode ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">New Passcode</label>
                    <div className="relative flex items-center">
                      <input
                        type={showNewPasscode ? "text" : "password"}
                        required
                        placeholder="Enter new passcode (min. 4 chars)"
                        value={newPasscode}
                        onChange={(e) => setNewPasscode(e.target.value)}
                        className="form-control pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPasscode(!showNewPasscode)}
                        className="absolute right-3 bg-transparent border-none text-slate-400 hover:text-slate-200 transition-colors p-1 flex items-center justify-center cursor-pointer"
                      >
                        {showNewPasscode ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Confirm New Passcode</label>
                    <div className="relative flex items-center">
                      <input
                        type={showConfirmPasscode ? "text" : "password"}
                        required
                        placeholder="Confirm new passcode"
                        value={confirmPasscode}
                        onChange={(e) => setConfirmPasscode(e.target.value)}
                        className="form-control pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPasscode(!showConfirmPasscode)}
                        className="absolute right-3 bg-transparent border-none text-slate-400 hover:text-slate-200 transition-colors p-1 flex items-center justify-center cursor-pointer"
                      >
                        {showConfirmPasscode ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {passcodeError && <p className="text-[#ef4444] text-xs font-semibold">{passcodeError}</p>}
                  {passcodeSuccess && <p className="text-[#10b981] text-xs font-semibold">{passcodeSuccess}</p>}

                  <button type="submit" className="self-start mt-2.5 py-3 px-6 text-sm flex items-center gap-2 btn btn-primary">
                    <Key size={16} />
                    <span>Change Workspace Passcode</span>
                  </button>
                </form>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
