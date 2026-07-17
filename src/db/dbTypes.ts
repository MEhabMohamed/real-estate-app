export interface SiteInfo {
  logoText: string;
  title: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  workingHours: string;
  tagline: string;
  theme?: string;
  websiteLink?: string;
  shadowColor?: string;
  logoGradientStart?: string;
  logoGradientEnd?: string;
  recoveryEmail?: string;
  recoveryWhatsapp?: string;
  recoveryPhone?: string;
}

export interface PropertyUnit {
  id: string;
  title: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  areaSqMt: number;
  imageUrl: string;
  description: string;
  status: 'available' | 'sold';
  type: 'apartment' | 'villa' | 'penthouse' | 'townhouse';
}

export interface ExplanatoryVideo {
  id: string;
  title: string;
  youtubeId: string;
  description: string;
}

export interface RepresentativePortfolio {
  name: string;
  title: string;
  bio: string;
  photoUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  experienceYears: number;
  unitsSold: number;
  activeListingsCount: number;
  achievements: string[];
}

export interface DeveloperBenefit {
  id: string;
  iconName: string;
  title: string;
  description: string;
}

export interface DeveloperInfo {
  companyName: string;
  description: string;
  benefits: DeveloperBenefit[];
}

export interface Inquiry {
  id: number;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  propertyPrice: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerMessage: string;
  isRead: boolean;
  createdAt: string;
}

export interface RealEstateDB {
  backgroundImage: string;
  siteInfo: SiteInfo;
  units: PropertyUnit[];
  videos: ExplanatoryVideo[];
  repPortfolio: RepresentativePortfolio;
  developerInfo: DeveloperInfo;
}
