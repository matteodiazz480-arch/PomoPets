export const PET_POSES = {
  wave: require('../../assets/pet/poses/pose_wave.png'),
  curious: require('../../assets/pet/poses/pose_curious.png'),
  march: require('../../assets/pet/poses/pose_march.png'),
  celebrate: require('../../assets/pet/poses/pose_celebrate.png'),
  think: require('../../assets/pet/poses/pose_think.png'),
  cheer: require('../../assets/pet/poses/pose_cheer.png'),
  focus: require('../../assets/pet/poses/pose_focus.png'),
  splash: require('../../assets/pet/splash_mascot.png'),
} as const;

export type PetPoseKey = keyof typeof PET_POSES;
