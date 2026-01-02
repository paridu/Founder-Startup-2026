
export enum StartupPhase {
  IDEA_VALIDATION = '1. ตรวจสอบไอเดียและความเจ็บปวด',
  MANUAL_MVP = '2. ออกแบบ Manual MVP',
  BORING_NICHE = '3. เจาะ Niche ที่น่าเบื่อแต่ลึก',
  MONETIZATION = '4. การสร้างรายได้และพิสูจน์คุณค่า',
  AUTOMATION = '5. เตรียมความพร้อมสู่ Automation'
}

export interface MessageSource {
  uri: string;
  title?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  imageUrl?: string;
  sources?: MessageSource[];
}

export interface StartupContext {
  idea: string;
  customers: string;
  constraints: string;
  currentPhase: StartupPhase;
  searchSources?: string[];
}

export interface ValidationMetrics {
  painSeverity: number;
  marketDepth: number;
  revenuePotential: number;
  bigTechDefense: number;
}

export interface AhpRecord {
  id: string;
  timestamp: number;
  winnerIdea: string;
  customers: string;
  fullAnalysis: string; 
  messages: Message[]; 
  metrics: ValidationMetrics;
}
