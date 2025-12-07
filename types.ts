export interface ImageFile {
  id: string;
  data: string; // Base64 string
  mimeType: string;
  name: string;
}

export interface EditHistoryItem {
  id: string;
  originalImage: ImageFile;
  editedImage: ImageFile | null;
  prompt: string;
  timestamp: number;
}

export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  EDITING = 'EDITING',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS',
}