import React from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { habitatBackgroundStyles } from '../style';

const BG_DAY = require('../../assets/backgrounds/bg_day.jpg');
const BG_SUNSET = require('../../assets/backgrounds/bg_sunset.jpg');
const BG_NIGHT = require('../../assets/backgrounds/bg_night.jpg');

export type HabitatPeriod = 'day' | 'sunset' | 'night';

export function getHabitatPeriod(hour = new Date().getHours()): HabitatPeriod {
  if (hour >= 6 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'sunset';
  return 'night';
}

const BG_BY_PERIOD: Record<HabitatPeriod, { source: any; fallbackColor: string }> = {
  day: { source: BG_DAY, fallbackColor: '#D6E3DF' },
  sunset: { source: BG_SUNSET, fallbackColor: '#2E1F47' },
  night: { source: BG_NIGHT, fallbackColor: '#25263B' },
};

type Props = {
  children?: React.ReactNode;
  transparentDesktop?: boolean;
};

export default function HabitatBackground({ children, transparentDesktop = false }: Props) {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;

  if (desktop && transparentDesktop) {
    return (
      <View style={habitatBackgroundStyles.transparentContainer} pointerEvents="box-none">
        {children}
      </View>
    );
  }

  const period = getHabitatPeriod();
  const activeBg = BG_BY_PERIOD[period];

  return (
    <View style={[habitatBackgroundStyles.container, { backgroundColor: activeBg.fallbackColor }]}>
      <Image
        source={activeBg.source}
        resizeMode="cover"
        style={
          desktop
            ? [StyleSheet.absoluteFill, { width: '100%', height: '100%' }]
            : { position: 'absolute', top: 0, left: 0, right: 0, width: '100%', height: '52%' }
        }
      />
      <View style={habitatBackgroundStyles.content} pointerEvents="box-none">
        {children}
      </View>
    </View>
  );
}
