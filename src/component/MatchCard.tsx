import React, { useRef, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, Image, ImageBackground, Animated
} from "react-native";
import { Match } from "../api/footballApi";
import Icon from "react-native-vector-icons/Ionicons";
import ScalePressable from "./ScalePressable";

// Import hook tema & style dinamis
import { useTheme } from "../context/ThemeContext";
import { getGlobalStyles } from "../style/globalStyles";
import { ThemeColors } from "../style/theme";
import { scale, moderateScale, verticalScale } from "../style/responsive";

interface MatchCardProps {
  match: Match;
  onPress: () => void;
  isFavorite: boolean;
  onToggleFavorite: (match: Match) => void;
}

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').substring(0, 3).toUpperCase();
};

const formatTime = (date: string) => {
  return new Date(date).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
};


const MatchCard: React.FC<MatchCardProps> = ({
  match, onPress, isFavorite, onToggleFavorite
}) => {
  // Panggil hook tema (masih dipake untuk badge & ikon)
  const { theme } = useTheme();
  // Buat style dinamis
  const styles = createStyles(theme.colors); // Kirim colors untuk badge, dll.

  const home = match.homeTeam?.name ?? "Home";
  const away = match.awayTeam?.name ?? "Away";
  const homeLogo = (match.homeTeam as any)?.crest;
  const awayLogo = (match.awayTeam as any)?.crest;
  const status = match.status;
  const isLive = status === 'IN_PLAY' || status === 'PAUSED';
  const isUpcoming = status === 'SCHEDULED' || status === 'TIMED';
  const isFinished = status === 'FINISHED';
  const stadium = (match as any).stadium ?? 'Unknown Stadium';
  const league = (match as any).competition?.name ?? 'Unknown League';
  // Fallback image if cardBackground is missing from API
  const cardBackground = (match as any).cardBackground ?? "https://images.unsplash.com/photo-1522778119026-d647f0565c6a?auto=format&fit=crop&q=80&w=600";


  // Pulse Animation for LIVE badge
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isLive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [isLive, pulseAnim]);

  return (
    <ScalePressable
      style={styles.cardContainer}
      onPress={onPress}
    >
      <ImageBackground
        source={{ uri: cardBackground }}
        style={styles.card}
        imageStyle={styles.cardImage}
      >
        <View style={styles.overlay} />

        <View style={styles.cardHeader}>
          <View>
            {isLive && (
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <View style={[styles.badge, styles.badgeLive]}>
                  <Text style={styles.badgeText}>LIVE</Text>
                </View>
              </Animated.View>
            )}
            {isUpcoming && (<View style={[styles.badge, styles.badgeUpcoming]}><Text style={styles.badgeText}>UPCOMING</Text></View>)}
            {isFinished && (<View style={[styles.badge, styles.badgeFinished]}><Text style={styles.badgeText}>FINISHED</Text></View>)}
          </View>

          <TouchableOpacity
            onPress={() => onToggleFavorite(match)}
            style={[styles.heartIconCircle, isFavorite && styles.heartIconCircleActive]}
          >
            <Icon
              name={isFavorite ? "heart" : "heart-outline"}
              size={18}
              // DIUBAH: Warna ikon pasif jadi putih, bukan ikut tema
              color={isFavorite ? theme.colors.accent : '#FFFFFF'}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.team}>
            <View style={styles.logoContainer}>
              {homeLogo ? (<Image source={{ uri: homeLogo }} style={styles.logoImage} />) : (<Text style={styles.logoText}>{getInitials(home)}</Text>)}
            </View>
            <Text style={styles.teamName}>{home}</Text>
          </View>
          <View style={styles.scoreContainer}>
            {isLive || isFinished ? (
              <Text style={styles.scoreText}>{match.score.fullTime.home ?? 0} - {match.score.fullTime.away ?? 0}</Text>
            ) : (
              <Text style={styles.vsText}>vs</Text>
            )}
          </View>
          <View style={[styles.team, styles.teamAway]}>
            <View style={styles.logoContainer}>
              {awayLogo ? (<Image source={{ uri: awayLogo }} style={styles.logoImage} />) : (<Text style={styles.logoText}>{getInitials(away)}</Text>)}
            </View>
            <Text style={styles.teamName}>{away}</Text>
          </View>
        </View>

        <View style={styles.footerContainer}>
          <View style={styles.footerInfoItem}>
            <Icon name="time-outline" size={14} color={theme.colors.accent} />
            <Text style={styles.footerText}>{formatTime(match.utcDate)}</Text>
          </View>
          <View style={styles.footerSeparator} />
          <View style={styles.footerInfoItem}>
            <Icon name="location-outline" size={14} color={theme.colors.accent} />
            <View style={styles.footerStackedText}>
              <Text style={styles.footerText}>{stadium}</Text>
              <Text style={styles.footerTextLeague}>{league.toUpperCase()}</Text>
            </View>
          </View>
        </View>
      </ImageBackground>
    </ScalePressable>
  );
};

// DIUBAH: Style jadi fungsi
const createStyles = (colors: ThemeColors) => StyleSheet.create({
  cardContainer: {
    marginVertical: verticalScale(8),
    marginHorizontal: scale(12),
    borderRadius: scale(16),
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: verticalScale(2) },
    shadowOpacity: 0.3,
    shadowRadius: scale(4),
    borderWidth: 1,
    borderColor: colors.border, // Glass border
  },
  card: { padding: scale(16) },
  cardImage: { borderRadius: scale(16), resizeMode: 'cover', opacity: 0.5 }, // Reduce opacity for glass effect over image
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.card, // Use semitransparent card color
    borderRadius: scale(16),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  badge: {
    paddingVertical: verticalScale(4),
    paddingHorizontal: scale(8),
    borderRadius: scale(12),
  },
  badgeLive: { backgroundColor: colors.danger },
  badgeUpcoming: { backgroundColor: colors.accent },
  badgeFinished: { backgroundColor: colors.border },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: moderateScale(10),
  },
  heartIconCircle: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: 'rgba(255, 255, 255, 0.1)', // Glass circular btn
    justifyContent: 'center',
    alignItems: 'center',
  },
  heartIconCircleActive: {
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
  },
  team: { flex: 3, alignItems: 'center' },
  teamAway: { alignItems: 'center' },
  logoContainer: {
    width: scale(48),
    height: scale(48),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  logoImage: { width: scale(48), height: scale(48), resizeMode: 'contain' },
  logoText: {
    color: colors.textPrimary,
    fontWeight: 'bold',
    fontSize: moderateScale(16),
  },
  teamName: {
    color: colors.textPrimary,
    fontWeight: '600',
    fontSize: moderateScale(14),
    textAlign: 'center',
  },
  scoreContainer: { flex: 2, alignItems: 'center' },
  scoreText: {
    color: colors.textPrimary,
    fontSize: moderateScale(24),
    fontWeight: 'bold',
  },
  vsText: {
    color: colors.textSecondary,
    fontSize: moderateScale(14),
    fontWeight: '600'
  },
  footerContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)', // Subtle inner container
    borderRadius: scale(12),
    padding: scale(10),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  footerInfoItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  footerSeparator: {
    width: 1,
    height: '60%',
    backgroundColor: colors.border,
  },
  footerText: {
    color: colors.textPrimary,
    marginLeft: scale(6),
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  footerStackedText: { marginLeft: scale(6) },
  footerTextLeague: {
    color: colors.textSecondary,
    fontSize: moderateScale(10),
    fontWeight: '500',
  },
});

export default React.memo(MatchCard);