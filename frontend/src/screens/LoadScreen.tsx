import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, Platform, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EVOLUTION_STAGES } from '../data/pets';
import { PET_POSES } from '../data/petPoses';
import { loadScreenStyles } from '../style';
import { preloadWebAsset, resolveAssetUri } from '../utils/assetUri';

const LOAD_DURATION = 1150;
const BG_DAY = require('../../assets/backgrounds/bg_day.jpg');

type Props = {
  ready: boolean;
  onFinish: () => void;
};

export default function LoadScreen({ ready, onFinish }: Props) {
  const insets = useSafeAreaInsets();
  const desktop = useWindowDimensions().width >= 900;
  const pop = useRef(new Animated.Value(0.94)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const minTimeDoneRef = useRef(false);
  const finishedRef = useRef(false);
  const readyRef = useRef(ready);
  readyRef.current = ready;

  const splashUri = useMemo(
    () => (Platform.OS === 'web' ? resolveAssetUri(PET_POSES.splash) : null),
    []
  );

  useEffect(() => {
    preloadWebAsset(PET_POSES.splash, 'image');
    preloadWebAsset(PET_POSES.wave, 'image');
    preloadWebAsset(PET_POSES.curious, 'image');
    preloadWebAsset(EVOLUTION_STAGES[0].eyesOpen, 'image');
    preloadWebAsset(EVOLUTION_STAGES[0].videoWebm, 'video');
    preloadWebAsset(BG_DAY, 'image');

    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(pop, {
        toValue: 1,
        friction: 7,
        tension: 130,
        useNativeDriver: true,
      }),
    ]).start();

    const barAnim = Animated.timing(progress, {
      toValue: 1,
      duration: LOAD_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });

    barAnim.start(({ finished }) => {
      if (finished) {
        minTimeDoneRef.current = true;
        if (readyRef.current && !finishedRef.current) {
          finishedRef.current = true;
          onFinish();
        }
      }
    });

    return () => barAnim.stop();
  }, [fade, onFinish, pop, progress]);

  useEffect(() => {
    if (ready && minTimeDoneRef.current && !finishedRef.current) {
      finishedRef.current = true;
      onFinish();
    }
  }, [ready, onFinish]);

  const iconSide = desktop ? 210 : 176;
  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={[loadScreenStyles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 42 }]}>
      <StatusBar style="light" />
      <View />
      <Animated.View style={[loadScreenStyles.centerWrap, { opacity: fade, transform: [{ scale: pop }] }]}>
        {Platform.OS === 'web' && splashUri ? (
          React.createElement('img', {
            src: splashUri,
            alt: 'PomoPets',
            loading: 'eager',
            decoding: 'sync',
            style: {
              width: iconSide,
              height: iconSide,
              objectFit: 'contain',
              display: 'block',
            },
          })
        ) : (
          <Image
            source={PET_POSES.splash}
            style={[loadScreenStyles.mascot, desktop && loadScreenStyles.desktopMascot]}
            resizeMode="contain"
          />
        )}
      </Animated.View>
      <View style={loadScreenStyles.bottomArea}>
        <Text style={[loadScreenStyles.brand, desktop && loadScreenStyles.desktopBrand]}>PomoPets</Text>
        <View style={loadScreenStyles.track}>
          <Animated.View style={[loadScreenStyles.fill, { width: barWidth }]} />
        </View>
      </View>
    </View>
  );
}
