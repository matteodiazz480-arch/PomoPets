import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, timerRingStyles } from '../style';

type Props = {
  progress: number;
  label: string;
  sublabel: string;
  size?: number;
};

export default function TimerRing({ progress, label, sublabel, size = 180 }: Props) {
  const stroke = size >= 240 ? 15 : size < 140 ? 10 : 12;
  const radius = Math.max(1, (size - stroke) / 2);
  const circumference = 2 * Math.PI * radius;
  const safeProgress = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
  const dashOffset = circumference * (1 - safeProgress);

  return (
    <View style={[timerRingStyles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.primary}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={timerRingStyles.center}>
        <Text
          style={[
            timerRingStyles.time,
            size < 140 && timerRingStyles.smallTime,
            size >= 240 && timerRingStyles.largeTime,
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            timerRingStyles.sub,
            size < 140 && timerRingStyles.smallSub,
            size >= 240 && timerRingStyles.largeSub,
          ]}
        >
          {sublabel}
        </Text>
      </View>
    </View>
  );
}
