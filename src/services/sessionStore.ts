import type { RealEstateDB, Inquiry, PropertyUnit, ExplanatoryVideo, RepresentativePortfolio, DeveloperInfo, SiteInfo } from '../types/realEstateTypes';

const SESSION_DB_KEY = 'aura_real_estate_db';
const SESSION_INQUIRIES_KEY = 'aura_inquiries';
const SESSION_ADMIN_PASSCODE_KEY = 'aura_admin_passcode';
const SESSION_IS_ADMIN_KEY = 'aura_is_admin';
const SESSION_RESET_TOKEN_KEY = 'aura_reset_token';
const SESSION_RESET_EXPIRY_KEY = 'aura_reset_token_expiry';

export const DEFAULT_SITE_INFO: SiteInfo = {
  logoText: 'AURA REALTY',
  title: 'Aura Luxury Real Estate',
  phone: '+1 (555) 789-1024',
  whatsapp: '15557891024',
  email: 'alexander@aurarealty.com',
  address: '9540 Wilshire Blvd, Beverly Hills, CA 90212',
  workingHours: 'Mon - Sat: 9:00 AM - 7:00 PM',
  tagline: 'Discover Architectural Masterpieces Built Around Your Vision',
  theme: 'dark',
  websiteLink: 'https://www.southparkstudios.com',
  shadowColor: '#fbbf24',
  logoGradientStart: '#ffffff',
  logoGradientEnd: '#94a3b8',
  recoveryEmail: 'admin@aurarealty.com',
  recoveryWhatsapp: '15557891024',
  recoveryPhone: '+1 (555) 789-1024',
};

export const DEFAULT_UNITS: PropertyUnit[] = [
  {
    id: 'unit-1',
    title: 'The Obsidian Pavilion',
    price: 4850000,
    location: 'Beverly Crest, Los Angeles',
    bedrooms: 5,
    bathrooms: 6,
    areaSqMt: 6200,
    imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
    description: 'A striking architectural statement utilizing dark concrete, steel frame, and expansive glass panels. Features a private infinity pool overlooking the canyon, state-of-the-art automation, and custom Italian finishes throughout.',
    status: 'available',
    type: 'villa'
  },
  {
    id: 'unit-2',
    title: 'Aura Heights Penthouse',
    price: 2950000,
    location: 'Downtown Core, Los Angeles',
    bedrooms: 3,
    bathrooms: 3.5,
    areaSqMt: 3100,
    imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
    description: 'Perched on the 48th floor, this duplex penthouse offers 360-degree skyline views. Wrap-around terraces, soaring 18ft ceilings, private elevator access, and a custom chef kitchen with Gaggenau appliances.',
    status: 'available',
    type: 'penthouse'
  },
  {
    id: 'unit-3',
    title: 'Elysian Valley Villa',
    price: 3600000,
    location: 'Bel Air, Los Angeles',
    bedrooms: 4,
    bathrooms: 5,
    areaSqMt: 4800,
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
    description: 'A seamless blend of indoor-outdoor living. Pocket glass doors open to manicured gardens, outdoor fireplace, and private spa. Exceptional security features and highly private layout.',
    status: 'available',
    type: 'villa'
  },
  {
    id: 'unit-4',
    title: 'The Larchmont Townhouse',
    price: 1850000,
    location: 'Hancock Park, Los Angeles',
    bedrooms: 3,
    bathrooms: 3,
    areaSqMt: 2400,
    imageUrl: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80',
    description: 'Elegant contemporary townhouse in a tree-lined neighborhood. Multi-level floorplan with private rooftop deck, dedicated study room, and secure subterranean private double-car garage.',
    status: 'sold',
    type: 'townhouse'
  }
];

export const DEFAULT_VIDEOS: ExplanatoryVideo[] = [
  {
    id: 'video-1',
    title: 'Touring the Obsidian Pavilion - Modern Architecture at its Finest',
    youtubeId: 'dQw4w9WgXcQ',
    description: 'A comprehensive walkthrough showcasing the indoor-outdoor flow, structural innovation, and unique materiality of our flagship listing.'
  },
  {
    id: 'video-2',
    title: 'The Developer Vision: Sustainability & Longevity',
    youtubeId: 'L_LUpne5fbg',
    description: 'An inside look at our construction engineering processes, showing the structural foundation, insulation, and high-efficiency HVAC design.'
  }
];

export const DEFAULT_REP: RepresentativePortfolio = {
  name: 'Alexander Vance',
  title: 'Executive Vice President of Sales',
  bio: 'With over 12 years of specialized luxury sales experience in the Los Angeles area, Alexander has facilitated over $450 Million in volume. His philosophy centers on absolute discretion, transparency, and data-driven market insight. By treating real estate acquisitions as both lifestyle decisions and legacy investments, he ensures his clients secure exceptional assets under optimal terms.',
  photoUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
  phone: '+1 (555) 789-1024',
  whatsapp: '15557891024',
  email: 'alexander@aurarealty.com',
  experienceYears: 12,
  unitsSold: 320,
  activeListingsCount: 15,
  achievements: [
    'Top 1% Luxury Producer nationwide (2021-2025)',
    'Member of the National Elite Broker Alliance',
    'Certified International Property Specialist (CIPS)'
  ]
};

export const DEFAULT_DEV: DeveloperInfo = {
  companyName: 'Aura Developments',
  description: 'Aura Developments is an award-winning premium developer focused on residential masterpieces. For over 15 years, we have pushed the boundaries of modern engineering, integrating sustainable architecture, advanced home automation, and artisanal construction practices to deliver structures of lasting beauty and legacy value.',
  benefits: [
    {
      id: 'benefit-1',
      title: 'Uncompromised Engineering Quality',
      description: 'Our structures utilize reinforced post-tensioned concrete, high-efficiency thermal insulation, and double-glazed low-emissivity glass to exceed building standards and guarantee decades of durability.',
      iconName: 'Shield'
    },
    {
      id: 'benefit-2',
      title: 'Bespoke Interior Customization',
      description: 'Buying early-stage enables custom material selection. From premium Carrara marble selections to oak flooring finishes and bespoke lighting schematics, we adapt the space to your preferences.',
      iconName: 'Award'
    },
    {
      id: 'benefit-3',
      title: 'Flexible and Interest-Free Installments',
      description: 'We offer structured payment schemes tailored around construction milestones, starting with 10% booking fee, with transparent, developer-backed interest-free schedules.',
      iconName: 'Coins'
    },
    {
      id: 'benefit-4',
      title: 'Guaranteed On-Time Handover',
      description: 'Backed by escrow security, we pledge a contractual completion guarantee. Every project has met its deadline, backed by strict delay-compensation provisions.',
      iconName: 'Clock'
    }
  ]
};

export const DEFAULT_DB: RealEstateDB = {
  backgroundImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
  siteInfo: DEFAULT_SITE_INFO,
  units: DEFAULT_UNITS,
  videos: DEFAULT_VIDEOS,
  repPortfolio: DEFAULT_REP,
  developerInfo: DEFAULT_DEV
};

export const DEFAULT_INQUIRIES: Inquiry[] = [
  {
    id: 1,
    propertyId: 'unit-1',
    propertyTitle: 'The Obsidian Pavilion',
    propertyImage: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
    propertyPrice: 4850000,
    customerName: 'Marcus Sterling',
    customerEmail: 'm.sterling@example.com',
    customerPhone: '+1 (555) 349-8812',
    customerMessage: 'I am interested in scheduling a private private viewing of The Obsidian Pavilion this weekend.',
    isRead: false,
    createdAt: new Date().toISOString()
  }
];

export const sessionStore = {
  getRealEstateData(): RealEstateDB {
    try {
      const stored = sessionStorage.getItem(SESSION_DB_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Could not read from sessionStorage:', e);
    }
    // Initialize default if not present
    this.saveRealEstateData(DEFAULT_DB);
    return DEFAULT_DB;
  },

  saveRealEstateData(data: RealEstateDB): void {
    try {
      sessionStorage.setItem(SESSION_DB_KEY, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent('aura_db_updated', { detail: data }));
    } catch (e) {
      console.error('Could not save to sessionStorage:', e);
    }
  },

  getInquiries(): Inquiry[] {
    try {
      const stored = sessionStorage.getItem(SESSION_INQUIRIES_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Could not read inquiries from sessionStorage:', e);
    }
    this.saveInquiries(DEFAULT_INQUIRIES);
    return DEFAULT_INQUIRIES;
  },

  saveInquiries(inquiries: Inquiry[]): void {
    try {
      sessionStorage.setItem(SESSION_INQUIRIES_KEY, JSON.stringify(inquiries));
      window.dispatchEvent(new CustomEvent('aura_inquiries_updated', { detail: inquiries }));
    } catch (e) {
      console.error('Could not save inquiries to sessionStorage:', e);
    }
  },

  saveInquiry(data: {
    propertyId?: string;
    propertyTitle?: string;
    propertyImage?: string;
    propertyPrice?: number;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    customerMessage?: string;
  }): Inquiry {
    const inquiries = this.getInquiries();
    const newInquiry: Inquiry = {
      id: Date.now(),
      propertyId: data.propertyId || '',
      propertyTitle: data.propertyTitle || '',
      propertyImage: data.propertyImage || '',
      propertyPrice: data.propertyPrice || 0,
      customerName: data.customerName || '',
      customerEmail: data.customerEmail || '',
      customerPhone: data.customerPhone || '',
      customerMessage: data.customerMessage || '',
      isRead: false,
      createdAt: new Date().toISOString()
    };
    const updated = [newInquiry, ...inquiries];
    this.saveInquiries(updated);
    return newInquiry;
  },

  toggleInquiryRead(id: number): Inquiry[] {
    const inquiries = this.getInquiries();
    const updated = inquiries.map(inq => inq.id === id ? { ...inq, isRead: !inq.isRead } : inq);
    this.saveInquiries(updated);
    return updated;
  },

  deleteInquiry(id: number): Inquiry[] {
    const inquiries = this.getInquiries();
    const updated = inquiries.filter(inq => inq.id !== id);
    this.saveInquiries(updated);
    return updated;
  },

  getAdminPasscode(): string {
    return sessionStorage.getItem(SESSION_ADMIN_PASSCODE_KEY) || 'Admin@456';
  },

  setAdminPasscode(passcode: string): void {
    sessionStorage.setItem(SESSION_ADMIN_PASSCODE_KEY, passcode);
  },

  authenticateAdmin(passcode: string): boolean {
    const currentPasscode = sessionStorage.getItem(SESSION_ADMIN_PASSCODE_KEY);
    if (!currentPasscode) return false;
    const isValid = passcode === currentPasscode;
    if (isValid) {
      this.setAdminAuthenticated(true);
    }
    return isValid;
  },

  changeAdminPasscode(currentPasscode: string, newPasscode: string): { success: boolean; error?: string } {
    const stored = sessionStorage.getItem(SESSION_ADMIN_PASSCODE_KEY);
    if (!stored || currentPasscode !== stored) {
      return { success: false, error: 'Current passcode is incorrect.' };
    }
    if (!newPasscode || newPasscode.trim().length < 6) {
      return { success: false, error: 'New passcode must be at least 6 characters long.' };
    }
    this.setAdminPasscode(newPasscode);
    return { success: true };
  },

  requestPasscodeReset(_method: 'email', origin?: string): {
    success: boolean;
    error?: string;
    resetUrl?: string;
    simulatedEmailBody?: string;
    email?: string;
  } {
    const db = this.getRealEstateData();
    const recoveryEmail = db.siteInfo.recoveryEmail || 'admin@aurarealty.com';

    // Generate token
    const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
    const expires = Date.now() + 15 * 60 * 1000; // 15 mins

    sessionStorage.setItem(SESSION_RESET_TOKEN_KEY, token);
    sessionStorage.setItem(SESSION_RESET_EXPIRY_KEY, expires.toString());

    const hostOrigin = origin || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173');
    const resetUrl = `${hostOrigin}/admin?resetToken=${token}`;

    const simulatedEmailBody = `
========================================
[OUTGOING RESET EMAIL TRIGGERED VIA SESSION STORE]
To: ${recoveryEmail}
Subject: Brokerage Workspace Passcode Reset Request
Date: ${new Date().toUTCString()}
----------------------------------------
Hello ${db.repPortfolio.name || 'Admin'},

We received a request to reset your passcode for the Brokerage Workspace.
Please click the link below to define your new passcode. This link is valid for 15 minutes:

${resetUrl}

If you did not request this reset, please ignore this email.
========================================
    `;

    return {
      success: true,
      email: recoveryEmail,
      resetUrl,
      simulatedEmailBody
    };
  },

  verifyResetToken(token: string): { valid: boolean; error?: string } {
    if (!token) return { valid: false, error: 'Token is required.' };
    const storedToken = sessionStorage.getItem(SESSION_RESET_TOKEN_KEY);
    const storedExpiry = sessionStorage.getItem(SESSION_RESET_EXPIRY_KEY);

    if (!storedToken || storedToken !== token) {
      return { valid: false, error: 'Invalid or expired reset token.' };
    }

    if (storedExpiry && parseInt(storedExpiry) < Date.now()) {
      return { valid: false, error: 'Reset token has expired (15 minutes limit).' };
    }

    return { valid: true };
  },

  resetAdminPasscode(token: string, newPasscode: string): { success: boolean; error?: string } {
    const verify = this.verifyResetToken(token);
    if (!verify.valid) {
      return { success: false, error: verify.error || 'Invalid reset token.' };
    }

    if (!newPasscode || newPasscode.trim().length < 4) {
      return { success: false, error: 'Passcode must be at least 4 characters long.' };
    }

    this.setAdminPasscode(newPasscode);
    sessionStorage.removeItem(SESSION_RESET_TOKEN_KEY);
    sessionStorage.removeItem(SESSION_RESET_EXPIRY_KEY);
    return { success: true };
  },

  isAdminAuthenticated(): boolean {
    return sessionStorage.getItem(SESSION_IS_ADMIN_KEY) === 'true';
  },

  setAdminAuthenticated(isAdmin: boolean): void {
    sessionStorage.setItem(SESSION_IS_ADMIN_KEY, isAdmin ? 'true' : 'false');
  }
};
