import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useGame } from '../context/GameContext';
import type { AccessoryCategory, AccessoryId } from '../data/accessories';
import { petAvatarStyles } from '../style';
import AccessoryOverlay from './AccessoryOverlay';

type Props = {
  eyesOpen: any;
  eyesClosed?: any;
  animation?: any;
  size?: number;
  feedSignal?: number;
  equipped?: Partial<Record<AccessoryCategory, AccessoryId>>;
};

const CORNOLIN_ANIMATION = require('../../assets/pet/pet_animation.webp');
const CORNOLIN_STATIC = require('../../Pets/Pet1-1.png');

export default function PetAvatar({
  eyesOpen,
  animation,
  size = 260,
  equipped,
}: Props) {
  const activeAnimation = animation ?? (eyesOpen === CORNOLIN_STATIC || !eyesOpen ? CORNOLIN_ANIMATION : null);
  const imageWidth = activeAnimation ? size : size * (677 / 369);

  const game = useGame();
  const activeEquipped = equipped ?? game?.state?.equippedAccessories ?? {};

  return (
    <View style={[petAvatarStyles.wrap, { width: size, height: size }]}>
      <View style={[petAvatarStyles.petImageFrame, { width: size, height: size }]}>
        <View style={StyleSheet.absoluteFill}>
          <Image
            source={activeAnimation || eyesOpen}
            style={[
              petAvatarStyles.petSprite,
              {
                width: activeAnimation ? size : imageWidth,
                height: size,
                left: activeAnimation ? 0 : (size - imageWidth) / 2,
              },
            ]}
            resizeMode="contain"
          />
          <AccessoryOverlay equipped={activeEquipped} size={size} />
        </View>
      </View>
    </View>
  );
}
