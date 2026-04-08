export interface MusicalLog {
  id: string;
  title: string;
  date: string;
  venue: string;
  rating: number;
  review: string;
  photo?: string; // Base64
  cast?: string;
}

export interface MusicalRanking {
  rank: number;
  title: string;
  period: string;
  venue: string;
  imageUrl?: string;
}
