import { StyleSheet } from 'react-native';
import { ThemeColors } from './theme';
import { scale, moderateScale } from './responsive';

export const getGlobalStyles = (colors: ThemeColors) => {
  return StyleSheet.create({
    // STYLES KONTAINER UTAMA
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    // STYLES TEKS
    textPrimary: {
      color: colors.textPrimary,
      fontSize: moderateScale(14),
    },
    textSecondary: {
      color: colors.textSecondary,
      fontSize: moderateScale(12),
    },
    title: {
      fontSize: moderateScale(22),
      fontWeight: '700',
      color: colors.textPrimary,
    },
    subtitle: {
      fontSize: moderateScale(14),
      color: colors.textSecondary,
    },

    // STYLES KOMPONEN
    card: {
      backgroundColor: colors.card,
      borderRadius: scale(16),
      padding: scale(14),
      marginVertical: scale(6),
      borderWidth: 1,
      borderColor: colors.border,
    },

    // Objek warna (biar gampang dipanggil) - REMOVED to fix type error
    // colors: { ...colors },
  });
};
