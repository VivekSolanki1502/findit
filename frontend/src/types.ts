// Types used across the frontend
export interface LostItem {
  name: string;
  category: string;
  colour: string;
  brand?: string;
  location: string;
  description: string;
  photo_url?: string;
  date_lost: string; // ISO string
}

export interface FoundItem {
  name: string;
  category: string;
  colour: string;
  location: string;
  description: string;
  photo_url?: string;
  date_found: string; // ISO string
}

export interface MatchResult {
  score: number;
  explanation: string;
}

export interface Badge {
  badge_id: string;
  code: string;
  name: string;
  description: string;
  icon_url?: string;
}
