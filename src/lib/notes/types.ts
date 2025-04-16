export interface Tag {
  id: string;
  name: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  isArchived: boolean;
  isFavorite: boolean;
  isPublic?: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
  tags: Tag[];
}
