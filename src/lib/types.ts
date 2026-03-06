export type DocumentStatus = 'pending' | 'embedding' | 'indexed' | 'error';

export interface IngestedDocument {
  id: string;
  title: string;
  content: string;
  status: DocumentStatus;
  createdAt: string;
  tags: string[];
}

export interface SearchResult {
  doc_id: string;
  score: number;
  text: string;
}