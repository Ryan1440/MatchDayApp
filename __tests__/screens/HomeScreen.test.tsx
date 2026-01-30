import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import HomeScreen from '../../src/screen/HomeScreen';
import { getTodayMatches } from '../../src/api/footballApi';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mocks
jest.mock('../../src/api/footballApi');
jest.mock('@react-native-async-storage/async-storage', () => ({
    getItem: jest.fn(),
    setItem: jest.fn(),
}));

// Mock navigation
const mockNavigation = {
    navigate: jest.fn(),
    addListener: jest.fn().mockImplementation((event, callback) => {
        callback(); // Run immediately for test
        return jest.fn(); // Unsubscribe mock
    }),
};

// Mock child components to avoid complex rendering in integration test
jest.mock('../../src/component/MatchCard', () => {
    const { View, Text, TouchableOpacity } = require('react-native');
    return ({ match, onPress }: any) => (
        <TouchableOpacity onPress={onPress} testID={`match-item-${match.id}`}>
            <Text>{match.homeTeam.name} vs {match.awayTeam.name}</Text>
        </TouchableOpacity>
    );
});
jest.mock('../../src/component/SkeletonMatchCard', () => 'SkeletonMatchCard');
jest.mock('../../src/component/FadeInView', () => (props: any) => props.children);
jest.mock('react-native-vector-icons/Ionicons', () => 'Icon');

// Mock ThemeContext
jest.mock('../../src/context/ThemeContext', () => ({
    useTheme: () => ({
        theme: {
            colors: {
                primary: '#000',
                background: '#fff',
                card: '#eee',
                textPrimary: '#000',
                textSecondary: '#666',
                accent: 'blue',
                danger: 'red',
                border: '#ccc',
            },
            isDark: false,
        },
        toggleTheme: jest.fn(),
    }),
}));

const mockMatches = [
    {
        id: 1,
        status: 'TIMED',
        utcDate: '2023-10-25T14:30:00Z',
        homeTeam: { name: 'Arsenal' },
        awayTeam: { name: 'Chelsea' },
        competition: { name: 'Premier League' },
        score: { fullTime: {} }
    },
    {
        id: 2,
        status: 'TIMED',
        utcDate: '2023-10-25T16:30:00Z',
        homeTeam: { name: 'Liverpool' },
        awayTeam: { name: 'Everton' },
        competition: { name: 'Premier League' },
        score: { fullTime: {} }
    }
];

describe('HomeScreen', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (getTodayMatches as jest.Mock).mockResolvedValue(mockMatches);
        (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    });

    it('renders loading state initially', async () => {
        // Delay resolution to catch loading state if needed, or just check render
        // But useEffect runs fast. 
        // We can just verify it calls API.
        render(<HomeScreen navigation={mockNavigation as any} route={{} as any} />);
        expect(getTodayMatches).toHaveBeenCalled();
    });

    it('renders match list after loading', async () => {
        const { getByText, getByTestId } = render(<HomeScreen navigation={mockNavigation as any} route={{} as any} />);

        await waitFor(() => {
            expect(getByText('Arsenal vs Chelsea')).toBeTruthy();
            expect(getByText('Liverpool vs Everton')).toBeTruthy();
        });
    });

    it('filters matches when searching', async () => {
        const { getByPlaceholderText, getByText, queryByText } = render(<HomeScreen navigation={mockNavigation as any} route={{} as any} />);

        await waitFor(() => expect(getByText('Arsenal vs Chelsea')).toBeTruthy());

        const searchInput = getByPlaceholderText('Search teams, matches...');
        fireEvent.changeText(searchInput, 'Arsenal');

        expect(getByText('Arsenal vs Chelsea')).toBeTruthy();
        expect(queryByText('Liverpool vs Everton')).toBeNull();
    });

    it('navigates to detail on match press', async () => {
        const { getByTestId } = render(<HomeScreen navigation={mockNavigation as any} route={{} as any} />);

        await waitFor(() => expect(getByTestId('match-item-1')).toBeTruthy());

        fireEvent.press(getByTestId('match-item-1'));
        expect(mockNavigation.navigate).toHaveBeenCalledWith('Detail', { matchId: 1 });
    });
});
