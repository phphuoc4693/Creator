
export enum Status {
  IDEA = 'Idea',
  IN_PROGRESS = 'Đang thực hiện',
  COMPLETED = 'Đã hoàn thành',
  POSTED = 'Đã đăng',
}

export enum Source {
  TIKTOK = 'TikTok',
  FACEBOOK = 'Facebook',
  YOUTUBE = 'YouTube',
  INSTAGRAM = 'Instagram',
  OTHER = 'Khác',
}

export enum Priority {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

// --- NEW: CUSTOMER LIFECYCLE STAGES ---
export enum ContentStage {
  UNAWARE = 'Chưa biết (Vấn đề)',       // Đỏ: Gây chú ý, nói về nỗi đau
  AWARENESS = 'Tìm hiểu (Giải pháp)',   // Xanh Dương: Giáo dục, hướng dẫn
  CONSIDERATION = 'So sánh (Niềm tin)', // Cam: Tại sao chọn tôi, USP
  RETENTION = 'Đã mua (Chăm sóc)',      // Xanh Lá: Hướng dẫn sử dụng, Upsell
}

// --- NEW: DASHBOARD GOALS ---
export interface MedalGoal {
  id: string;
  milestoneValue: number; // e.g., 50000
  targetCount: number;    // e.g., 10
}

// --- NEW: CAMERA ANGLES ---
export type CameraAngleCategory = 'vertical' | 'horizontal' | 'distance' | 'specialty';

export interface CameraAngle {
  id: string;
  name: string;
  category: CameraAngleCategory;
  description: string;
  promptSample?: string;
}

// --- NEW SCRIPT STRUCTURE ---

export interface ScriptStrategy {
  projectName: string;
  targetAudience: string;
  bigIdea: string;
  moodTone: string;
  duration: string;
}

export interface ScriptScene {
  id: string;
  type: 'HOOK' | 'INTRO' | 'BODY' | 'CTA' | 'OUTRO';
  visual: string; // Hình ảnh (Góc quay, hành động)
  imageUrl?: string; // URL ảnh storyboard (Upload hoặc AI)
  
  // Split Audio
  sfx: string; // Tiếng động
  music: string; // Nhạc nền
  
  dialogue: string; // Lời thoại/VO
  textOverlay: string; // Text/Đồ họa
  time: string;
  notes: string;
  colorCode?: 'green' | 'yellow' | 'gray'; // A-Roll, B-Roll, Animation
  
  // Advanced fields
  energyLevel?: number; // 1-10
  psychology?: string; // Mục tiêu cảm xúc
  visualRef?: string; // Link ảnh/video mẫu
  transition?: string; // Hiệu ứng chuyển cảnh
}

export interface SceneCategory {
  id: string;
  name: string;
  color?: string; 
}

export interface SavedScene {
  id: string;
  name: string; // Tên gợi nhớ (VD: Intro biến hình)
  categoryId: string;
  sceneContent: ScriptScene;
  dateSaved: string;
}

export interface ScriptLogistics {
  props: string; // Đạo cụ
  wardrobe: string; // Trang phục
  locations: string; // Bối cảnh
}

export interface Script {
  id: string;
  title: string;
  
  strategy?: ScriptStrategy;
  scenes?: ScriptScene[];
  logistics?: ScriptLogistics;

  // New fields
  hookVariations?: string[]; // A/B Testing Hooks
  thumbnailPlan?: string;
  
  linkedIdeaId?: string;
  
  // Deprecated
  hook?: string;
  body?: string;
  cta?: string;
}

// ----------------------------

export interface VideoIdea {
  id: string;
  url: string;
  dateSaved: string;
  topic: string;
  channelName: string;
  source: Source;
  notes?: string;
}

export interface CommentIdea {
  id: string;
  content: string;
  url: string;
  source: Source;
  painPoint: string;
  topic: string;
  desire: string;
  languageNotes: string;
  notes?: string; // New: For detailed analysis/rich text
}

export interface PersonalStory {
  id: string;
  topic: string;
  content: string;
  meaning: string; // Bài học rút ra
  dateSaved: string;
}

export interface PlatformStatus {
  tiktok: boolean;
  youtube: boolean;
  facebook: boolean;
  instagram: boolean;
}

export interface PlatformViews {
  tiktok?: number;
  youtube?: number;
  facebook?: number;
  instagram?: number;
}

export interface ContentItem {
  id: string;
  title: string;
  status: Status;
  dueDate: string;
  assignee?: string;
  scriptId?: string; 
  description?: string;
  priority: Priority;
  channel?: Source; // Primary channel context
  platforms: PlatformStatus; // Multi-channel tracking
  views?: PlatformViews; // Tracking milestone views
  script?: Script; // Link script directly to content
  stage?: ContentStage; // NEW: Lifecycle stage mapping
}

export interface MusicTrack {
  id: string;
  type: 'music' | 'sfx'; // NEW: Distinguish between Music and SFX
  name: string;
  author: string;
  duration: string;
  topic: string; // Was tags
  topicColor?: string; 
  copyright: boolean; // New field
  url: string; // New field
  notes: string; // New field
  trending: boolean;
}

// --- KNOWLEDGE BASE ---
export interface KnowledgeCategory {
  id: string;
  title: string;
  color: string; // Tailwind class for bg/text
  iconId?: string; // 'mindset' | 'tips' | 'algo' | 'books' | 'default'
}

export interface KnowledgeArticle {
  id: string;
  categoryId: string;
  title: string;
  content: string; // Rich text HTML
  summary?: string; // Short description for preview
  coverImage?: string; // URL for cover image
  lastUpdated: string;
  pinned?: boolean;
  tags?: string[];
}

export type ViewState = 'dashboard' | 'content' | 'script' | 'ideas' | 'music' | 'knowledge';
