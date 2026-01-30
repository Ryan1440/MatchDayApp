// Definisikan tipe untuk warna
export interface ThemeColors {
  background: string;
  card: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  accent: string;
  danger: string;
  primary: string;
}

// Warna-warna ini bisa lo ganti sesuai selera
export const lightColors: ThemeColors = {
  background: '#F0F2F5',
  card: '#FFFFFF',
  textPrimary: '#1A2332', // Dark Navy Text
  textSecondary: '#64748B', // Blue-ish Gray
  border: '#E2E8F0',
  accent: '#00B894', // Figma Teal
  danger: '#EF4444',
  primary: '#3B82F6',
};

export const darkColors: ThemeColors = {
  background: '#0F172A', // Deep Dark Navy (Main BG)
  card: 'rgba(30, 41, 59, 0.7)', // Glassmorphism Dark Navy (Card BG)
  textPrimary: '#FFFFFF',
  textSecondary: '#94A3B8', // Muted Blue-Gray
  border: 'rgba(148, 163, 184, 0.1)', // Subtle border
  accent: '#00B894', // Figma Teal
  danger: '#EF4444',
  primary: '#3B82F6',
};

// Objek helper untuk di-pass ke Context
export const theme = {
  light: lightColors,
  dark: darkColors,
};