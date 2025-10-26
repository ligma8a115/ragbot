
export interface Experience {
  title: string;
  company: string;
  duration: string;
  responsibilities: string[];
}

export interface Education {
  degree: string;
  school: string;
  duration: string;
}

export interface ResumeData {
  fileName: string;
  name: string;
  email: string;
  phone: string;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
}

export interface MatchExplanation {
  strengths: string[];
  weaknesses: string[];
  summary: string;
}

export interface MatchResult {
  resume: ResumeData;
  score: number;
  explanation: MatchExplanation;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
  sources?: GroundingSource[];
}

export interface GroundingSource {
    uri: string;
    title: string;
}
