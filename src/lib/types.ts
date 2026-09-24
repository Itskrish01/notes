export interface Tag {
  id: string;
  name: string;
  createdAt?: number;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  excerpt: string;
  wordCount: number;
  tagIds: string[];
  isFavorite: boolean;
  isArchived: boolean;
  isPublic: boolean;
  authorName?: string;
  createdAt: number;
  updatedAt: number;
}

export interface UserProfile {
  name: string;
  email: string;
  photoURL?: string | null;
  createdAt?: number;
}

export interface Payment {
  id: string;
  amount: number;
  credits: number;
  status: string;
  createdAt: number;
}

export type NoteSort = "updated" | "created" | "title";
