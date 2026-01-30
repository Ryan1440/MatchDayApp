import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, SafeAreaView, TouchableOpacity, ActivityIndicator, Modal, TouchableWithoutFeedback } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getGlobalStyles } from '../style/globalStyles';
import { ThemeColors } from '../style/theme';
import { scale, moderateScale, verticalScale } from '../style/responsive';
import Icon from 'react-native-vector-icons/Ionicons';
import FadeInView from '../component/FadeInView';
// Import API
import { getStandings, StandingTable } from '../api/footballApi';

// List Kompetisi
const COMPETITIONS = [
    { code: 'PL', name: 'Liga Inggris' },
    { code: 'SA', name: 'Liga Italia' },
    { code: 'PD', name: 'La Liga Spanyol' },
    { code: 'CL', name: 'Liga Champions' },
    { code: 'BL1', name: 'Liga Jerman' },
    { code: 'FL1', name: 'Liga Prancis' },
    { code: 'DED', name: 'Liga Belanda' },
    { code: 'BSA', name: 'Liga Brazil' },
    { code: 'PPL', name: 'Liga Portugal' },
    { code: 'ELC', name: 'Liga Championship' },
    { code: 'WC', name: 'Piala Dunia' },
    { code: 'EC', name: 'Piala Eropa' },
];

const StandingsScreen: React.FC = () => {
    const { theme } = useTheme();
    const colors = theme.colors;
    const globalStyles = getGlobalStyles(colors);
    const styles = createStyles(colors);

    // State
    const [standings, setStandings] = useState<StandingTable[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [competitionCode, setCompetitionCode] = useState('PL');
    const [modalVisible, setModalVisible] = useState(false);

    const activeCompetitionName = COMPETITIONS.find(c => c.code === competitionCode)?.name || 'Pilih Liga';

    const fetchStandings = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getStandings(competitionCode);
            setStandings(data);
        } catch (err: any) {
            setError(err.message || 'Failed to load standings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStandings();
    }, [competitionCode]);

    const renderForm = (form: string | null) => {
        if (!form) return <View style={styles.formContainer} />;
        const results = form.split(',');
        return (
            <View style={styles.formContainer}>
                {results.map((res, index) => (
                    <View
                        key={index}
                        style={[
                            styles.formDot,
                            { backgroundColor: res === 'W' ? colors.accent : res === 'L' ? colors.danger : colors.textSecondary }
                        ]}
                    />
                ))}
            </View>
        );
    };

    const renderItem = ({ item, index }: { item: StandingTable; index: number }) => (
        <FadeInView delay={index * 50} duration={400} style={styles.row}>
            <Text style={styles.cellPos}>{item.position}</Text>
            <View style={styles.cellTeam}>
                <Image source={{ uri: item.team.crest }} style={styles.teamLogo} />
                <Text style={styles.teamName} numberOfLines={1}>{item.team.name}</Text>
            </View>
            <Text style={styles.cellStat}>{item.playedGames}</Text>
            <Text style={styles.cellStatBold}>{item.points}</Text>
            <Text style={styles.cellStat}>{item.won}</Text>
            <Text style={styles.cellStat}>{item.draw}</Text>
            <Text style={styles.cellStat}>{item.lost}</Text>
            <Text style={styles.cellStatLong}>{item.goalsFor}:{item.goalsAgainst}</Text>
            <Text style={styles.cellStat}>{item.goalDifference}</Text>
        </FadeInView>
    );

    return (
        <SafeAreaView style={globalStyles.container}>
            <View style={styles.header}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={globalStyles.title}>Standings 🏆</Text>

                    {/* Trigger Dropdown Button */}
                    <TouchableOpacity
                        style={styles.dropdownButton}
                        onPress={() => setModalVisible(true)}
                    >
                        <Text style={styles.dropdownButtonText}>{activeCompetitionName}</Text>
                        <Icon name="chevron-down" size={16} color={colors.textPrimary} style={{ marginLeft: 8 }} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Modal for Dropdown */}
            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setModalVisible(false)}
                >
                    <View style={styles.dropdownMenu}>
                        <FlatList
                            data={COMPETITIONS}
                            keyExtractor={(item) => item.code}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[
                                        styles.dropdownItem,
                                        competitionCode === item.code && styles.dropdownItemActive
                                    ]}
                                    onPress={() => {
                                        setCompetitionCode(item.code);
                                        setModalVisible(false);
                                    }}
                                >
                                    <Text style={[
                                        styles.dropdownItemText,
                                        competitionCode === item.code && styles.dropdownItemTextActive
                                    ]}>
                                        {item.name}
                                    </Text>
                                    {competitionCode === item.code && (
                                        <Icon name="checkmark" size={16} color="#FFF" />
                                    )}
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Table Header */}
            <View style={styles.tableHeader}>
                <Text style={styles.headerPos}>Pos</Text>
                <Text style={styles.headerTeam}>Team</Text>
                <Text style={styles.headerStat}>Main</Text>
                <Text style={styles.headerStat}>Poin</Text>
                <Text style={styles.headerStat}>M</Text>
                <Text style={styles.headerStat}>S</Text>
                <Text style={styles.headerStat}>K</Text>
                <Text style={styles.headerStatLong}>Goal</Text>
                <Text style={styles.headerStat}>+/-</Text>
            </View>

            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={colors.accent} />
                </View>
            ) : error ? (
                <View style={{ padding: 20, alignItems: 'center' }}>
                    <Text style={{ color: colors.danger, marginBottom: 10 }}>{error}</Text>
                    <TouchableOpacity onPress={fetchStandings} style={{ padding: 10, backgroundColor: colors.card, borderRadius: 8 }}>
                        <Text style={{ color: colors.textPrimary }}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={standings}
                    keyExtractor={(item) => String(item.team.id)}
                    renderItem={({ item, index }) => (
                        <FadeInView delay={index * 50} duration={400} style={styles.row}>
                            <Text style={styles.cellPos}>{item.position}</Text>
                            <View style={styles.cellTeam}>
                                <Image source={{ uri: item.team.crest }} style={styles.teamLogo} />
                                <Text style={styles.teamName} numberOfLines={1}>{item.team.name}</Text>
                            </View>
                            <Text style={styles.cellStat}>{item.playedGames}</Text>
                            <Text style={styles.cellStatBold}>{item.points}</Text>
                            <Text style={styles.cellStat}>{item.won}</Text>
                            <Text style={styles.cellStat}>{item.draw}</Text>
                            <Text style={styles.cellStat}>{item.lost}</Text>
                            <Text style={styles.cellStatLong}>{item.goalsFor}:{item.goalsAgainst}</Text>
                            <Text style={styles.cellStat}>{item.goalDifference}</Text>
                        </FadeInView>
                    )}
                    contentContainerStyle={{ paddingBottom: verticalScale(20) }}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={<Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: 20 }}>No standings available.</Text>}
                />
            )}
        </SafeAreaView>
    );
};

const createStyles = (colors: ThemeColors) => StyleSheet.create({
    header: {
        paddingHorizontal: scale(12),
        paddingTop: verticalScale(10),
        paddingBottom: verticalScale(10),
    },
    dropdownButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: colors.card,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border,
    },
    dropdownButtonText: {
        color: colors.textPrimary,
        fontWeight: '600',
        fontSize: moderateScale(14),
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: scale(20),
    },
    dropdownMenu: {
        backgroundColor: colors.card,
        borderRadius: 12,
        maxHeight: '60%',
        paddingVertical: 8,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    dropdownItem: {
        paddingVertical: verticalScale(12),
        paddingHorizontal: scale(16),
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.border,
    },
    dropdownItemActive: {
        backgroundColor: colors.primary, // Highlight active item with primary color
    },
    dropdownItemText: {
        fontSize: moderateScale(14),
        color: colors.textPrimary,
    },
    dropdownItemTextActive: {
        color: '#FFF',
        fontWeight: 'bold',
    },

    tableHeader: {
        flexDirection: 'row',
        paddingVertical: verticalScale(10),
        paddingHorizontal: scale(8),
        backgroundColor: colors.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        alignItems: 'center',
    },
    headerPos: { width: scale(22), textAlign: 'center', color: colors.textSecondary, fontSize: moderateScale(11), fontWeight: 'bold' },
    headerTeam: { flex: 1, color: colors.textSecondary, fontSize: moderateScale(11), fontWeight: 'bold', paddingLeft: 4 },
    headerStat: { width: scale(24), textAlign: 'center', color: colors.textSecondary, fontSize: moderateScale(11), fontWeight: 'bold' },
    headerStatLong: { width: scale(38), textAlign: 'center', color: colors.textSecondary, fontSize: moderateScale(11), fontWeight: 'bold' },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: verticalScale(10),
        paddingHorizontal: scale(4),
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.card,
        marginVertical: 1,
        marginHorizontal: scale(2),
        borderRadius: scale(4),
    },
    cellPos: { width: scale(22), textAlign: 'center', color: colors.textSecondary, fontSize: moderateScale(12) },
    cellTeam: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingRight: 4 },
    teamLogo: { width: scale(18), height: scale(18), marginRight: scale(4), resizeMode: 'contain' },
    teamName: { flex: 1, color: colors.textPrimary, fontSize: moderateScale(13), fontWeight: '600' },

    cellStat: { width: scale(24), textAlign: 'center', color: colors.textPrimary, fontSize: moderateScale(12) },
    cellStatBold: { width: scale(24), textAlign: 'center', color: colors.textPrimary, fontSize: moderateScale(12), fontWeight: 'bold' },
    cellStatLong: { width: scale(38), textAlign: 'center', color: colors.textPrimary, fontSize: moderateScale(12) },

    formContainer: { flexDirection: 'row', gap: 2 },
    formDot: { width: scale(6), height: scale(6), borderRadius: scale(3) },
});

export default StandingsScreen;
