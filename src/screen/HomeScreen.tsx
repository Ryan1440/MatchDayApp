import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  FlatList,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getTodayMatches, Match } from "../api/footballApi";
import MatchCard from "../component/MatchCard";
import SkeletonMatchCard from "../component/SkeletonMatchCard"; // FIXED IMPORT
// ... (rest of imports)

// ... (rest of code)
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HomeStackParamList } from "../navigation/AppNavigator";
import Icon from "react-native-vector-icons/Ionicons";
import FadeInView from "../component/FadeInView";

// Import hook tema & style dinamis
import { useTheme } from "../context/ThemeContext";
import { getGlobalStyles } from "../style/globalStyles";
import { ThemeColors } from "../style/theme";
import { scale, moderateScale, verticalScale } from "../style/responsive";

type Props = NativeStackScreenProps<HomeStackParamList, "Home">;

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());

  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // Panggil hook tema
  const { theme, toggleTheme } = useTheme();
  // Buat style dinamis
  const globalStyles = getGlobalStyles(theme.colors);
  const styles = createStyles(theme.colors);

  const loadFavoriteIds = async () => {
    try {
      const stored = await AsyncStorage.getItem("favorites");
      const list: Match[] = stored ? JSON.parse(stored) : [];
      const ids = new Set(list.map(m => m.id));
      setFavoriteIds(ids);
    } catch (err) {
      console.error("Error loading favorite IDs:", err);
    }
  };

  const loadMatches = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTodayMatches();
      setMatches(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = useCallback(async (match: Match) => {
    try {
      const stored = await AsyncStorage.getItem("favorites");
      const list: Match[] = stored ? JSON.parse(stored) : [];
      let newFavoriteIds = new Set(favoriteIds);

      const exists = newFavoriteIds.has(match.id);

      if (exists) {
        const newList = list.filter(m => m.id !== match.id);
        await AsyncStorage.setItem("favorites", JSON.stringify(newList));
        newFavoriteIds.delete(match.id);
      } else {
        list.push(match);
        await AsyncStorage.setItem("favorites", JSON.stringify(list));
        newFavoriteIds.add(match.id);
      }
      setFavoriteIds(new Set(newFavoriteIds));
    } catch (err) {
      console.error("Toggle favorite error:", err);
    }
  }, [favoriteIds]);

  const handlePress = useCallback((matchId: number) => {
    navigation.navigate("Detail", { matchId });
  }, [navigation]);

  const renderItem = useCallback(({ item, index }: { item: Match; index: number }) => (
    <FadeInView delay={index * 100} duration={500}>
      <MatchCard
        match={item}
        onPress={() => handlePress(item.id)}
        isFavorite={favoriteIds.has(item.id)}
        onToggleFavorite={toggleFavorite}
      />
    </FadeInView>
  ), [favoriteIds, handlePress, toggleFavorite]);

  useEffect(() => {
    loadMatches();
    loadFavoriteIds();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadMatches();
      loadFavoriteIds();
    });
    return unsubscribe;
  }, [navigation]);

  // ... imports moved to top (logic assumed)

  if (loading) {
    return (
      <SafeAreaView style={globalStyles.container}>
        <View style={styles.header}>
          <Text style={globalStyles.title}>MatchDay ⚽</Text>
        </View>
        <View style={{ paddingHorizontal: 12 }}>
          <SkeletonMatchCard />
          <SkeletonMatchCard />
          <SkeletonMatchCard />
        </View>
      </SafeAreaView>
    );
  }

  // Filter Logic
  const filteredMatches = matches.filter(m => {
    const query = searchQuery.toLowerCase();
    const home = m.homeTeam.name.toLowerCase();
    const away = m.awayTeam.name.toLowerCase();
    const league = m.competition?.name?.toLowerCase() ?? '';
    return home.includes(query) || away.includes(query) || league.includes(query);
  });

  const liveMatchesCount = matches.filter(
    m => m.status === 'IN_PLAY' || m.status === 'PAUSED'
  ).length;

  return (
    <SafeAreaView style={globalStyles.container}>
      {/* Header Custom */}
      <View style={styles.header}>
        <Text style={globalStyles.title}>MatchDay ⚽</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={loadMatches} style={{ marginRight: 20 }}>
            <Icon name="refresh-outline" size={28} color={theme.colors.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity onPress={toggleTheme}>
            <Icon
              name={theme.isDark ? "sunny-outline" : "moon-outline"}
              size={28}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search-outline" size={20} color={theme.colors.textSecondary} style={{ marginRight: 8 }} />
        <TextInput
          placeholder="Search teams, matches..."
          placeholderTextColor={theme.colors.textSecondary}
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Info Banner */}
      {liveMatchesCount > 0 && (
        <View style={styles.infoBanner}>
          <Icon name="radio-button-on" size={16} color="#FF6B6B" style={{ marginRight: 8 }} />
          <Text style={styles.infoBannerText}>
            {liveMatchesCount} Live Matches... Don't miss the action!
          </Text>
        </View>
      )}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <FlatList
        data={filteredMatches}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Tidak ada pertandingan hari ini.</Text>
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={10}
        removeClippedSubviews={true}
      />
    </SafeAreaView>
  );
};

// Style jadi fungsi
const createStyles = (colors: ThemeColors) => StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(12),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(10),
  },
  headerIcons: {
    flexDirection: "row",
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: scale(12),
    paddingHorizontal: scale(12),
    borderRadius: scale(12),
    height: verticalScale(45),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: moderateScale(14),
    paddingVertical: 0,
  },
  infoBanner: {
    backgroundColor: "rgba(255, 107, 107, 0.1)",
    padding: scale(12),
    borderRadius: scale(8),
    marginHorizontal: scale(12),
    marginBottom: verticalScale(10),
    flexDirection: "row",
    alignItems: "center",
  },
  infoBannerText: {
    color: "#FF6B6B",
    fontWeight: "bold",
    fontSize: moderateScale(14),
  },
  errorText: {
    padding: scale(12),
    color: "#FF6B6B",
    textAlign: "center",
    fontSize: moderateScale(14),
  },
  emptyText: {
    padding: scale(12),
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: verticalScale(20),
    fontSize: moderateScale(14),
  },
});

export default HomeScreen;