export enum Tool {
  Chatbot = 'AI Chatbot',
  ImageGenerator = 'Image Generator',
  SpeechStudio = 'Speech Studio',
  VideoStudio = 'Video Studio',
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  imageUrl?: string;
  imagePrompt?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
}

// --- Text-to-Speech Types ---

export type TTSModel = 'gemini' | 'openai' | 'browser';

export interface TTSVoice {
  name: string;
  lang: string;
  // For browser voices
  voiceURI?: string;
  // For API voices
  voiceId?: string;
}
