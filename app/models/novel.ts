export interface Chapter {
  chapter_id: number;
  chapter_name: string;
  chapter_link?: string | null;
  notes?: string | null;
  hasNext: boolean;
  hash?: string | null;
  content?: string;
  text?: string;
}

export interface Section {
  sect_id: string;
  sect_title: string;
  sect_index: number;
  volume_cover?: string | null;
  chapters: Chapter[];
}

export interface Novel {
  id: string;
  title: string;
  author: string;
  summary: string;
  cover: string | null;
  category?: string;
  status?: string;
  sections: Section[];
}

export interface Rating {
  userId: string;
  novelId: string;
  novelTitle: string;
  rating: number; // 1-5 stars
  comment?: string;
  createdAt: any;
  updatedAt: any;
}

export interface RatingStats {
  averageRating: number;
  totalRatings: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}
