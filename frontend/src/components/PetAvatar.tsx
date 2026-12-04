import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, View } from 'react-native';
import { useGame } from '../context/GameContext';
import type { AccessoryCategory, AccessoryId } from '../data/accessories';
import { PET_ANIM_FPS, PET_MOTION_TRACKS } from '../data/petMotionTracks';
import { EVOLUTION_STAGES } from '../data/pets';
import { petAvatarStyles } from '../style';
import { resolveAssetUri } from '../utils/assetUri';
import AccessoryOverlay from './AccessoryOverlay';

type Props = {
  stageId?: number;
  eyesOpen: any;
  eyesClosed?: any;
  animation?: any;
  videoWebm?: any;
  size?: number;
  feedSignal?: number;
  equipped?: Partial<Record<AccessoryCategory, AccessoryId>>
};

function supportsWebmAlpha(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/i.test(ua) ||
    (typeof navigator.platform === 'string' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) return false;
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/i.test(ua);
  if (isSafari) return false;
  return true;
}

function sampleTrack(frames: [number, number, number, number][], floatFrame: number) {
  const n = frames.length;
  const wrapped = ((floatFrame % n) + n) % n;
  const i0 = Math.floor(wrapped);
  const i1 = (i0 + 1) % n;
  const frac = wrapped - i0;
  const f0 = frames[i0];
  const f1 = frames[i1];
  return {
    dx: f0[0] + (f1[0] - f0[0]) * frac,
    dy: f0[1] + (f1[1] - f0[1]) * frac,
    rot: f0[2] + (f1[2] - f0[2]) * frac,
    sc: f0[3] + (f1[3] - f0[3]) * frac,
  };
}

export default function PetAvatar({
  stageId,
  eyesOpen,
  animation,
  videoWebm,
  size = 260,
  equipped,
}: Props) {
  const isFocused = useIsFocused();
  const game = useGame();
  const activeEquipped = equipped ?? game?.state?.equippedAccessories ?? {};
  const hasEquipped = Boolean(activeEquipped.head || activeEquipped.face || activeEquipped.neck);

  const matchedStage = useMemo(() => {
    if (stageId) return EVOLUTION_STAGES.find((s) => s.id === stageId) ?? EVOLUTION_STAGES[0];
    return EVOLUTION_STAGES.find((s) => s.eyesOpen === eyesOpen) ?? EVOLUTION_STAGES[0];
  }, [stageId, eyesOpen]);

  const resolvedStageId = matchedStage.id;
  const activeAnimation = animation ?? matchedStage.animation ?? null;
  const activeWebm = videoWebm ?? matchedStage.videoWebm ?? null;
  const webmUri = useMemo(() => (Platform.OS === 'web' ? resolveAssetUri(activeWebm) : null), [activeWebm]);
  const posterUri = useMemo(() => (Platform.OS === 'web' ? resolveAssetUri(eyesOpen) : null), [eyesOpen]);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [posterReady, setPosterReady] = useState(Platform.OS !== 'web');

  const videoRef = useRef<any>(null);
  const webOverlayRef = useRef<any>(null);
  const animStartRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : Date.now());

  const txAnim = useRef(new Animated.Value(0)).current;
  const tyAnim = useRef(new Animated.Value(0)).current;
  const rotAnim = useRef(new Animated.Value(0)).current;
  const scAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setVideoFailed(false);
    setVideoReady(false);
    setPosterReady(Platform.OS !== 'web');
  }, [webmUri, posterUri]);

  const useWebVideo = Platform.OS === 'web' && supportsWebmAlpha() && Boolean(webmUri) && !videoFailed;
  const track = activeAnimation ? PET_MOTION_TRACKS[resolvedStageId] : undefined;

  useEffect(() => {
    if (!track || !hasEquipped || !isFocused) {
      if (Platform.OS === 'web' && webOverlayRef.current?.style) {
        webOverlayRef.current.style.transform = 'translate3d(0px, 0px, 0) rotate(0deg) scale(1)';
      } else {
        txAnim.setValue(0);
        tyAnim.setValue(0);
        rotAnim.setValue(0);
        scAnim.setValue(1);
      }
      return;
    }

    let rafId = 0;
    let rvfcId = 0;
    let active = true;
    const scaleFactor = size / 220;

    const applyPose = (floatFrame: number) => {
      const { dx, dy, rot, sc } = sampleTrack(track.frames, floatFrame);
      const pxX = dx * scaleFactor;
      const pxY = dy * scaleFactor;

      if (Platform.OS === 'web' && webOverlayRef.current?.style) {
        webOverlayRef.current.style.transform = `translate3d(${pxX.toFixed(2)}px, ${pxY.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      } else {
        txAnim.setValue(pxX);
        tyAnim.setValue(pxY);
        rotAnim.setValue(rot);
        scAnim.setValue(sc);
      }
    };

    const getNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

    const computeCurrentFrame = () => {
      const video = videoRef.current;
      if (useWebVideo && video && video.readyState >= 2 && typeof video.currentTime === 'number') {
        return video.currentTime * PET_ANIM_FPS;
      }
      if (!useWebVideo) {
        return ((getNow() - animStartRef.current) / 1000) * PET_ANIM_FPS;
      }
      return 0;
    };

    applyPose(computeCurrentFrame());

    const video = videoRef.current;
    if (useWebVideo && video && typeof video.requestVideoFrameCallback === 'function') {
      const onVideoFrame = (_now: number, metadata: { mediaTime?: number }) => {
        if (!active) return;
        const mediaTime = typeof metadata?.mediaTime === 'number' ? metadata.mediaTime : video.currentTime;
        applyPose(mediaTime * PET_ANIM_FPS);
        rvfcId = video.requestVideoFrameCallback(onVideoFrame);
      };
      rvfcId = video.requestVideoFrameCallback(onVideoFrame);
      return () => {
        active = false;
        if (typeof video.cancelVideoFrameCallback === 'function') {
          video.cancelVideoFrameCallback(rvfcId);
        }
      };
    }

    const tick = () => {
      if (!active) return;
      applyPose(computeCurrentFrame());
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [track, hasEquipped, isFocused, size, useWebVideo, txAnim, tyAnim, rotAnim, scAnim]);

  const rotateInterpolated = rotAnim.interpolate({
    inputRange: [-45, 45],
    outputRange: ['-45deg', '45deg'],
  });

  return (
    <View style={[petAvatarStyles.wrap, { width: size, height: size }]}>
      <View style={[petAvatarStyles.petImageFrame, { width: size, height: size }]}>
        <View style={StyleSheet.absoluteFill}>
          {useWebVideo ? (
            <>
              {!videoReady && posterUri &&
                React.createElement('img', {
                  src: posterUri,
                  alt: '',
                  loading: 'eager',
                  decoding: 'sync',
                  onLoad: () => setPosterReady(true),
                  style: {
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: size,
                    height: size,
                    objectFit: 'contain',
                    display: 'block',
                    pointerEvents: 'none',
                  },
                })}
              {React.createElement('video', {
                ref: videoRef,
                src: webmUri,
                poster: posterUri ?? undefined,
                preload: 'auto',
                autoPlay: true,
                loop: true,
                muted: true,
                playsInline: true,
                onLoadedData: () => {
                  setVideoReady(true);
                  setPosterReady(true);
                },
                onPlaying: () => {
                  setVideoReady(true);
                  setPosterReady(true);
                },
                onError: () => setVideoFailed(true),
                style: {
                  width: size,
                  height: size,
                  objectFit: 'contain',
                  display: 'block',
                  pointerEvents: 'none',
                  opacity: videoReady ? 1 : 0,
                },
              })}
            </>
          ) : (
            <Image
              source={activeAnimation || eyesOpen}
              onLoad={() => {
                animStartRef.current = typeof performance !== 'undefined' ? performance.now() : Date.now();
                setPosterReady(true);
              }}
              style={[petAvatarStyles.petSprite, { width: size, height: size, left: 0 }]}
              resizeMode="contain"
            />
          )}

          {Platform.OS === 'web' ? (
            React.createElement(
              'div',
              {
                ref: webOverlayRef,
                style: {
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: size,
                  height: size,
                  pointerEvents: 'none',
                  transformOrigin: '50% 50%',
                  opacity: videoReady || posterReady ? 1 : 0,
                  willChange: hasEquipped && track ? 'transform' : 'auto',
                },
              },
              <AccessoryOverlay equipped={activeEquipped} size={size} stageId={resolvedStageId} />
            )
          ) : (
            <Animated.View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                {
                  transform: [
                    { translateX: txAnim },
                    { translateY: tyAnim },
                    { rotate: rotateInterpolated },
                    { scale: scAnim },
                  ],
                },
              ]}
            >
              <AccessoryOverlay equipped={activeEquipped} size={size} stageId={resolvedStageId} />
            </Animated.View>
          )}
        </View>
      </View>
    </View>
  );
}
