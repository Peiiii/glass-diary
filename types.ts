export interface DiaryEntry {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  date: string;
  position: [number, number, number]; // x, y, z coordinates in the tank
  rotation: [number, number, number];
}

export interface FloatingPhotoProps {
  entry: DiaryEntry;
  onClick: (entry: DiaryEntry) => void;
}
