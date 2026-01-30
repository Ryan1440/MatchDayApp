import React, { useEffect, useState, useRef } from "react";
import {
  View, Text, SafeAreaView, Alert, StyleSheet,
  TouchableOpacity, Image, ImageBackground, Animated
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getMatchById, Match } from "../api/footballApi";
import LoadingIndicator from "../component/LoadingIndicator";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HomeStackParamList } from "../navigation/AppNavigator";
import Icon from "react-native-vector-icons/Ionicons";
import LinearGradient from "react-native-linear-gradient";

// Import hook tema & style dinamis
import { useTheme } from "../context/ThemeContext";
import { getGlobalStyles } from "../style/globalStyles";
import { ThemeColors } from "../style/theme";
import { scale, moderateScale, verticalScale } from "../style/responsive";

type Props = NativeStackScreenProps<HomeStackParamList, "Detail">;

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').substring(0, 3).toUpperCase();
};

const DetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { matchId } = route.params;
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState<'Overview' | 'Lineup' | 'H2H'>('Overview');

  // Panggil hook tema
  const { theme } = useTheme();
  // Buat style dinamis
  const globalStyles = getGlobalStyles(theme.colors);
  const styles = createStyles(theme.colors);

  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const data = await getMatchById(matchId);
        setMatch(data);

        const stored = await AsyncStorage.getItem("favorites");
        const list: Match[] = stored ? JSON.parse(stored) : [];
        const exists = list.some((m) => m.id === matchId);
        setIsFavorite(exists);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [matchId]);

  const addToFavorites = async () => {
    if (!match) return;
    try {
      const stored = await AsyncStorage.getItem("favorites");
      const list: Match[] = stored ? JSON.parse(stored) : [];
      const exists = list.some((m) => m.id === match.id);

      if (!exists) {
        list.push(match);
        await AsyncStorage.setItem("favorites", JSON.stringify(list));
        Alert.alert("Sukses", "Ditambahkan ke favorit!");
        setIsFavorite(true);
      } else {
        Alert.alert("Info", "Pertandingan ini sudah ada di favorit!");
        setIsFavorite(true);
      }
    } catch (err) {
      console.error("Add favorite error:", err);
    }
  };

  const removeFromFavorites = async () => {
    if (!match) return;
    try {
      const stored = await AsyncStorage.getItem("favorites");
      const list: Match[] = stored ? JSON.parse(stored) : [];
      const newList = list.filter((m) => m.id !== match.id);
      await AsyncStorage.setItem("favorites", JSON.stringify(newList));
      Alert.alert("Sukses", "Dihapus dari favorit.");
      setIsFavorite(false);
    } catch (err) {
      console.error("Remove favorite error:", err);
    }
  };

  const toggleFavorite = () => {
    if (isFavorite) {
      removeFromFavorites();
    } else {
      addToFavorites();
    }
  };

  if (loading) return <LoadingIndicator />;
  if (!match) return <SafeAreaView style={globalStyles.container}><Text style={globalStyles.textPrimary}>Match not found.</Text></SafeAreaView>;

  // Data helpers
  const homeLogo = (match.homeTeam as any)?.crest;
  const awayLogo = (match.awayTeam as any)?.crest;
  const isUpcoming = match.status === 'SCHEDULED' || match.status === 'TIMED';
  const leagueName = (match as any).competition?.name ?? 'Detail Match';
  const stadium = (match as any).stadium ?? 'N/A';
  const attendance = (match as any).attendance ?? 'N/A';
  const referee = (match as any).referees?.[0]?.name ?? 'N/A';
  // Fallback image
  const cardBackground = (match as any).cardBackground ?? "https://images.unsplash.com/photo-1522778119026-d647f0565c6a?auto=format&fit=crop&q=80&w=800";
  const kickoffTime = new Date(match.utcDate).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const backgroundColor = theme.colors.background;

  // Animations
  const headerHeight = verticalScale(300);
  const imageScale = scrollY.interpolate({
    inputRange: [-100, 0],
    outputRange: [1.5, 1],
    extrapolateRight: 'clamp',
  });
  const imageTranslateY = scrollY.interpolate({
    inputRange: [0, headerHeight],
    outputRange: [0, headerHeight / 2],
    extrapolate: 'clamp',
  });

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Lineup':
        return (
          <View style={styles.tabContent}>
            <Text style={styles.tabPlaceholder}>Lineups not available in free API</Text>
            {/* Dummy Lineup Visuals */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 }}>
              <View style={{ alignItems: 'center' }}><View style={styles.dummyPlayer} /><Text style={styles.dummyPlayerText}>GK</Text></View>
              <View style={{ alignItems: 'center' }}><View style={[styles.dummyPlayer, { backgroundColor: theme.colors.danger }]} /><Text style={styles.dummyPlayerText}>GK</Text></View>
            </View>
          </View>
        );
      case 'H2H':
        return (
          <View style={styles.tabContent}>
            <Text style={styles.tabPlaceholder}>H2H History</Text>
            <View style={styles.h2hRow}><Text style={styles.infoValue}>W</Text><Text style={styles.infoTitle}>Last 5 Matches</Text><Text style={styles.infoValue}>L</Text></View>
          </View>
        );
      case 'Overview':
      default:
        return (
          <View style={[styles.infoGroup, { backgroundColor: backgroundColor }]}>
            {/* Stats Cards */}
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <View style={styles.iconCircle}>
                  <Icon name="time-outline" size={20} color={theme.colors.accent} />
                </View>
                <View style={styles.infoText}>
                  <Text style={styles.infoTitle}>Kickoff Time</Text>
                  <Text style={styles.infoValue}>Today at {kickoffTime}</Text>
                </View>
              </View>
              <View style={[styles.infoRow, { marginBottom: 0 }]}>
                <View style={styles.iconCircle}>
                  <Icon name="location-outline" size={20} color={theme.colors.accent} />
                </View>
                <View style={styles.infoText}>
                  <Text style={styles.infoTitle}>Stadium</Text>
                  <Text style={styles.infoValue}>{stadium}</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.infoCard, styles.infoRow, styles.favButton]}
              onPress={toggleFavorite}
            >
              <Icon
                name={isFavorite ? "heart" : "heart-outline"}
                size={24}
                color={isFavorite ? theme.colors.danger : theme.colors.textPrimary}
              />
              <Text style={[styles.infoValue, { marginLeft: 10 }]}>
                {isFavorite ? "Hapus dari Favorit" : "Tambah ke Favorit"}
              </Text>
            </TouchableOpacity>

            <View style={styles.cardRow}>
              <View style={[styles.infoCard, styles.halfCard]}>
                <Icon name="people-outline" size={24} color={theme.colors.accent} />
                <Text style={styles.infoTitle}>Attendance</Text>
                <Text style={styles.infoValue}>{attendance}</Text>
              </View>
              <View style={[styles.infoCard, styles.halfCard, { marginLeft: 8 }]}>
                <Icon name="trophy-outline" size={24} color={theme.colors.accent} />
                <Text style={styles.infoTitle}>Referee</Text>
                <Text style={styles.infoValue}>{referee}</Text>
              </View>
            </View>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={globalStyles.container}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >

        <Animated.View style={[
          styles.imageHeaderContainer,
          { transform: [{ translateY: imageTranslateY }, { scale: imageScale }] }
        ]}>
          <ImageBackground
            source={{ uri: cardBackground }}
            style={styles.imageHeaderImage}
            imageStyle={{ resizeMode: 'cover' }}
          >
            <View style={styles.overlay} />

            <View style={[styles.header, { marginTop: verticalScale(30) }]}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Icon name="arrow-back-outline" size={24} color="#FFF" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>{leagueName.toUpperCase()}</Text>
              <View style={{ width: 40 }} />
            </View>

            <View style={styles.teamContainer}>
              <View style={styles.team}>
                <View style={styles.logoContainer}>
                  {homeLogo ? (<Image source={{ uri: homeLogo }} style={styles.logoImage} />) : (<Text style={styles.logoText}>{getInitials(match.homeTeam.name)}</Text>)}
                </View>
                <Text style={styles.teamName}>{match.homeTeam.name}</Text>
              </View>
              <View style={styles.vsPill}><Text style={styles.vsText}>VS</Text></View>
              <View style={styles.team}>
                <View style={styles.logoContainer}>
                  {awayLogo ? (<Image source={{ uri: awayLogo }} style={styles.logoImage} />) : (<Text style={styles.logoText}>{getInitials(match.awayTeam.name)}</Text>)}
                </View>
                <Text style={styles.teamName}>{match.awayTeam.name}</Text>
              </View>
            </View>
            <LinearGradient colors={['transparent', backgroundColor]} style={styles.gradient} />
          </ImageBackground>
        </Animated.View>

        {/* Tab Switcher */}
        <View style={[styles.tabContainer, { backgroundColor: backgroundColor }]}>
          {['Overview', 'Lineup', 'H2H'].map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab as any)}
              style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <View style={{ minHeight: 500, backgroundColor: backgroundColor }}>
          {renderTabContent()}
        </View>

      </Animated.ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  imageHeaderContainer: { height: verticalScale(300), overflow: 'hidden' },
  imageHeaderImage: { height: verticalScale(300), width: '100%', resizeMode: 'cover' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  gradient: { height: verticalScale(100), width: '100%', position: 'absolute', bottom: 0 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: moderateScale(16),
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingBottom: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    zIndex: 10,
  },
  tabButton: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(20),
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: colors.accent,
  },
  tabText: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: moderateScale(14),
  },
  tabTextActive: {
    color: colors.accent,
    fontWeight: 'bold',
  },
  tabContent: {
    padding: scale(16),
    minHeight: 200,
  },
  tabPlaceholder: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginTop: verticalScale(20),
  },
  dummyPlayer: {
    width: scale(50), height: scale(50), borderRadius: scale(25), backgroundColor: colors.accent, marginBottom: 8,
  },
  dummyPlayerText: { color: colors.textPrimary },
  h2hRow: {
    flexDirection: 'row', justifyContent: 'space-between', padding: 16, backgroundColor: colors.card, borderRadius: 12, marginTop: 10
  },
  teamContainer: {
    marginTop: verticalScale(10),
    paddingHorizontal: scale(16),
    backgroundColor: 'transparent',
    paddingBottom: verticalScale(20),
  },
  team: { alignItems: 'center' },
  logoContainer: {
    width: scale(64),
    height: scale(64),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  logoImage: { width: scale(64), height: scale(64), resizeMode: 'contain' },
  logoText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: moderateScale(22),
  },
  teamName: { color: '#FFF', fontSize: moderateScale(18), fontWeight: '700' },
  vsPill: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: verticalScale(6),
    paddingHorizontal: scale(20),
    borderRadius: scale(15),
    alignSelf: 'center',
    marginVertical: verticalScale(16),
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)'
  },
  vsText: { color: '#FFF', fontWeight: 'bold', fontSize: moderateScale(14) },
  infoGroup: {
    marginTop: verticalScale(10),
    paddingHorizontal: scale(12),
    paddingBottom: verticalScale(20),
  },
  infoCard: {
    backgroundColor: colors.card,
    borderRadius: scale(16),
    padding: scale(16),
    marginBottom: verticalScale(12),
    borderWidth: 1, borderColor: colors.border
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  iconCircle: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: 'rgba(0, 168, 150, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoText: { marginLeft: scale(12) },
  infoTitle: { color: colors.textSecondary, fontSize: moderateScale(13) },
  infoValue: {
    color: colors.textPrimary,
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  favButton: { justifyContent: 'center', marginBottom: verticalScale(12) },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between' },
  halfCard: { flex: 1, alignItems: 'center', paddingVertical: verticalScale(12) },
});

export default DetailScreen;