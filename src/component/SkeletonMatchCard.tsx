import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { scale, verticalScale } from '../style/responsive';
import { useTheme } from '../context/ThemeContext';

const SkeletonMatchCard = () => {
    const { theme } = useTheme();
    const opacityAnim = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(opacityAnim, {
                    toValue: 0.7,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 0.3,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    const styles = StyleSheet.create({
        container: {
            backgroundColor: theme.colors.card,
            borderRadius: scale(16),
            marginVertical: verticalScale(8),
            marginHorizontal: scale(12),
            height: verticalScale(140),
            padding: scale(16),
            borderWidth: 1,
            borderColor: theme.colors.border,
            opacity: opacityAnim,
        },
        header: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: verticalScale(16),
        },
        pill: {
            width: scale(60),
            height: verticalScale(20),
            backgroundColor: theme.colors.border,
            borderRadius: scale(10),
        },
        circle: {
            width: scale(32),
            height: scale(32),
            borderRadius: scale(16),
            backgroundColor: theme.colors.border,
        },
        content: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        teamBlock: {
            alignItems: 'center',
        },
        logoBox: {
            width: scale(48),
            height: scale(48),
            backgroundColor: theme.colors.border,
            borderRadius: scale(24),
            marginBottom: verticalScale(8),
        },
        line: {
            width: scale(60),
            height: verticalScale(10),
            backgroundColor: theme.colors.border,
            borderRadius: scale(4),
        },
        scoreBox: {
            width: scale(40),
            height: verticalScale(24),
            backgroundColor: theme.colors.border,
            borderRadius: scale(4),
        }
    });

    return (
        <Animated.View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.pill} />
                <View style={styles.circle} />
            </View>
            <View style={styles.content}>
                <View style={styles.teamBlock}>
                    <View style={styles.logoBox} />
                    <View style={styles.line} />
                </View>
                <View style={styles.scoreBox} />
                <View style={styles.teamBlock}>
                    <View style={styles.logoBox} />
                    <View style={styles.line} />
                </View>
            </View>
        </Animated.View>
    );
};

export default SkeletonMatchCard;
