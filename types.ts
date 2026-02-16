
export interface Session {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  speakers: Speaker[];
  description: string;
  type: 'Keynote' | 'Workshop' | 'Panel' | 'Fireside Chat' | 'Product Launch';
  knowledgePartners: string[];
  topics: string[];
}

export interface Speaker {
  name: string;
  org: string;
  role: string;
  country?: string;
  sector?: 'Government' | 'Academia' | 'Industry' | 'Startup' | 'NGO';
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sessions?: Session[];
  timestamp: Date;
  tokensUsed?: number;
}

export enum Page {
  BROWSE = 'browse',
  CHAT = 'chat',
  ANALYTICS = 'analytics'
}

export interface LearningPath {
  id: string;
  name: string;
  description: string;
  sessionIds: string[];
  icon: string;
}
