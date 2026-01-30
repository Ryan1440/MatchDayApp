import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import MatchCard from '../../src/component/MatchCard';
import { Match } from '../../src/api/footballApi';

// Mock ScalePressable since it might use animations/gestures
jest.mock('../../src/component/ScalePressable', () => {
    const { TouchableOpacity } = require('react-native');
    return (props: any) => <TouchableOpacity {...props} testID="match-card-pressable" />;
});

// Mock vector icons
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

const mockMatch: Match = {
    id: 1,
    utcDate: '2023-10-25T14:30:00Z',
    status: 'TIMED',
    homeTeam: { id: 101, name: 'Home Team', crest: 'home-crest.png' },
    awayTeam: { id: 102, name: 'Away Team', crest: 'away-crest.png' },
    score: {
        fullTime: { home: null, away: null },
    },
    competition: { id: 2001, name: 'Premier League', emblem: 'pl.png' },
};

describe('MatchCard', () => {
    it('renders correctly with required props', () => {
        const onPress = jest.fn();
        const onToggleFavorite = jest.fn();
        const { getByText } = render(
            <MatchCard
                match={mockMatch}
                onPress={onPress}
                isFavorite={false}
                onToggleFavorite={onToggleFavorite}
            />
        );

        expect(getByText('Home Team')).toBeTruthy();
        expect(getByText('Away Team')).toBeTruthy();
        expect(getByText('vs')).toBeTruthy();
    });

    it('displays LIVE badge when status is IN_PLAY', () => {
        const liveMatch = { ...mockMatch, status: 'IN_PLAY', score: { fullTime: { home: 1, away: 0 } } };
        const { getByText } = render(
            <MatchCard
                match={liveMatch as Match}
                onPress={jest.fn()}
                isFavorite={false}
                onToggleFavorite={jest.fn()}
            />
        );

        expect(getByText('LIVE')).toBeTruthy();
        expect(getByText('1 - 0')).toBeTruthy();
    });

    it('calls onPress when pressed', () => {
        const onPress = jest.fn();
        const { getByTestId } = render(
            <MatchCard
                match={mockMatch}
                onPress={onPress}
                isFavorite={false}
                onToggleFavorite={jest.fn()}
            />
        );

        fireEvent.press(getByTestId('match-card-pressable'));
        expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('shows filled heart when isFavorite is true', () => {
        const { toJSON } = render(
            <MatchCard
                match={mockMatch}
                onPress={jest.fn()}
                isFavorite={true}
                onToggleFavorite={jest.fn()}
            />
        );
        // Checking if icon name prop changes requires inspecting props or matching snapshot
        // Simplified check: snapshot
        expect(toJSON()).toMatchSnapshot();
    });
});
