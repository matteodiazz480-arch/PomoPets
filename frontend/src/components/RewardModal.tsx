import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { PET_POSES } from '../data/petPoses';
import { rewardModalStyles } from '../style';
import BlurredModal from './BlurredModal';
import CoinIcon from './CoinIcon';
import ConfettiEffect from './ConfettiEffect';
import PrimaryButton from './PrimaryButton';

type Props = {
  visible: boolean;
  xp: number;
  coins: number;
  onClose: () => void;
};

export default function RewardModal({ visible, xp, coins, onClose }: Props) {
  return (
    <BlurredModal
      visible={visible}
      onClose={onClose}
      align="center"
      overlayChildren={<ConfettiEffect active={visible} />}
    >
      <View style={rewardModalStyles.card}>
        <View style={rewardModalStyles.trophyIconWrap}>
          <Image source={PET_POSES.celebrate} style={rewardModalStyles.rewardPoseImg} resizeMode="contain" />
        </View>
        <Text style={rewardModalStyles.title}>¡Sesión completada!</Text>
        <Text style={rewardModalStyles.subtitle}>Tu mascota está orgullosa de tu constancia</Text>
        <View style={rewardModalStyles.rewardsRow}>
          <View style={rewardModalStyles.rewardPill}>
            <Ionicons name="sparkles" size={14} color="#F59E0B" style={rewardModalStyles.rewardIcon} />
            <Text style={rewardModalStyles.rewardText}>+{xp} XP</Text>
          </View>
          <View style={[rewardModalStyles.rewardPill, rewardModalStyles.coinPill]}>
            <CoinIcon size={18} style={rewardModalStyles.rewardIcon} />
            <Text style={rewardModalStyles.rewardText}>+{coins}</Text>
          </View>
        </View>
        <PrimaryButton label="Continuar" onPress={onClose} />
      </View>
    </BlurredModal>
  );
}
