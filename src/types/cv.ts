export type CVType = 'general' | 'specialized';

export type TemplateId =
  // 20 No-Photo (ATS-Friendly Corporate)
  | 'classic-ats-blue'
  | 'faang-tech-minimal'
  | 'wall-street-finance'
  | 'mckinsey-consulting'
  | 'modern-dark-slate'
  | 'minimalist-monochrome'
  | 'emerald-fintech-ats'
  | 'crimson-legal-ats'
  | 'indigo-product-ats'
  | 'teal-data-science'
  | 'nordic-clean-ats'
  | 'big4-audit-classic'
  | 'startup-lean-ats'
  | 'royal-navy-exec'
  | 'carbon-terminal-dev'
  | 'ivory-academic-cv'
  | 'cobalt-cloud-arch'
  | 'amber-growth-ops'
  | 'swiss-grid-ats'
  | 'campus-fresher-pro'
  // 20 With-Photo (Modern & Executive Portrait)
  | 'executive-photo-header'
  | 'modern-sidebar-photo'
  | 'corporate-accent-photo'
  | 'emerald-sidebar-pro'
  | 'indigo-banner-exec'
  | 'right-sidebar-sleek'
  | 'teal-split-portrait'
  | 'burgundy-editorial-photo'
  | 'slate-right-executive'
  | 'royal-boxed-portrait'
  | 'obsidian-dark-photo'
  | 'plum-creative-sidebar'
  | 'charcoal-banner-pro'
  | 'azure-light-sidebar'
  | 'bronze-heritage-photo'
  | 'ocean-teal-banner'
  | 'graphite-minimal-photo'
  | 'cobalt-right-sidebar'
  | 'crimson-banner-exec'
  | 'sage-modern-sidebar';

export type DensityScale = 'compact' | 'standard' | 'relaxed';

export type PhotoShape = 'circle' | 'rounded-square';

export type EditorSectionId =
  | 'personal'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'certificates'
  | 'achievements'
  | 'education';

export interface PhotoSettings {
  dataUrl: string;
  shape: PhotoShape;
  zoom: number;
  offsetX: number;
  offsetY: number;
  showPhoto: boolean;
}

export interface PersonalInfo {
  fullName: string;
  headline: string;
  location: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
  languages: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  employmentType: string;
  location: string;
  duration: string;
  bullets: string[];
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  linkLabel: string;
  linkUrl: string;
  dateRange: string;
  bullets: string[];
  toolsUsed: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  location: string;
  degree: string;
  score: string;
  duration: string;
}

export interface CVData {
  personal: PersonalInfo;
  photo: PhotoSettings;
  experience: ExperienceItem[];
  generalSkills: SkillGroup[];
  specializedSkills: SkillGroup[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  achievements: string[];
  showAchievementsInGeneral: boolean;
  education: EducationItem[];
}

export type TemplateLayout =
  | 'classic-centered'
  | 'left-ruled'
  | 'split-header'
  | 'boxed-header'
  | 'banner-header'
  | 'sidebar-left'
  | 'sidebar-right'
  | 'dark-canvas';

export type TemplateFontStyle = 'sans' | 'serif' | 'mono-accent';

export type TemplateHeadingStyle =
  | 'underline'
  | 'left-bar'
  | 'double-rule'
  | 'minimal-caps'
  | 'shaded-bar';

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  photoTag: 'No Photo (ATS)' | 'With Photo';
  hasPhotoSlot: boolean;
  recommendedFor: CVType;
  industryTag: string;
  description: string;
  layout: TemplateLayout;
  fontStyle: TemplateFontStyle;
  headingStyle: TemplateHeadingStyle;
  swatchPrimary: string;
  swatchSurface: string;
  swatchAccent: string;
  headerBg?: string;
  sidebarBg?: string;
  sidebarLight?: boolean;
  isDark?: boolean;
}

export interface CompletionStats {
  percent: number;
  filledSections: number;
  totalSections: number;
  sectionStatus: Record<EditorSectionId, boolean>;
}
