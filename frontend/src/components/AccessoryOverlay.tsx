import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';
import type { AccessoryCategory, AccessoryId } from '../data/accessories';
import { PET_MOTION_TRACKS } from '../data/petMotionTracks';
import { accessoryOverlayStyles } from '../style';

type Props = {
  equipped: Partial<Record<AccessoryCategory, AccessoryId>>;
  size: number;
  stageId?: number;
};

function AccessoryDefs() {
  return (
    <Defs>
      <LinearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#FFF7B8" />
        <Stop offset="45%" stopColor="#FFD23F" />
        <Stop offset="100%" stopColor="#D98A00" />
      </LinearGradient>

      <LinearGradient id="goldBandGrad" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0%" stopColor="#F5B82E" />
        <Stop offset="100%" stopColor="#B87100" />
      </LinearGradient>

      <LinearGradient id="partyConeGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#FFE169" />
        <Stop offset="60%" stopColor="#FFB703" />
        <Stop offset="100%" stopColor="#FB8500" />
      </LinearGradient>

      <LinearGradient id="sakuraPetalGrad" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0%" stopColor="#FFE3EE" />
        <Stop offset="65%" stopColor="#FFA8C8" />
        <Stop offset="100%" stopColor="#F472B6" />
      </LinearGradient>

      <LinearGradient id="beretGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#F43F5E" />
        <Stop offset="65%" stopColor="#BE123C" />
        <Stop offset="100%" stopColor="#881337" />
      </LinearGradient>

      <LinearGradient id="capGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#60A5FA" />
        <Stop offset="65%" stopColor="#2563EB" />
        <Stop offset="100%" stopColor="#1D4ED8" />
      </LinearGradient>

      <LinearGradient id="headphoneBandGrad" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0%" stopColor="#475569" />
        <Stop offset="100%" stopColor="#1E293B" />
      </LinearGradient>

      <LinearGradient id="redGrad" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0%" stopColor="#FF7A85" />
        <Stop offset="55%" stopColor="#EE3E54" />
        <Stop offset="100%" stopColor="#B91C3B" />
      </LinearGradient>

      <LinearGradient id="scarfGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#FFA96B" />
        <Stop offset="60%" stopColor="#F97316" />
        <Stop offset="100%" stopColor="#C2410C" />
      </LinearGradient>

      <LinearGradient id="bandanaGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#2DD4BF" />
        <Stop offset="65%" stopColor="#0D9488" />
        <Stop offset="100%" stopColor="#115E59" />
      </LinearGradient>

      <LinearGradient id="glassReflectionGrad" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
        <Stop offset="45%" stopColor="#DDF3FF" stopOpacity="0.18" />
        <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.04" />
      </LinearGradient>

      <LinearGradient id="sunglassLensGrad" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0%" stopColor="#2A2F45" stopOpacity="0.92" />
        <Stop offset="100%" stopColor="#11131C" stopOpacity="0.82" />
      </LinearGradient>

      <LinearGradient id="heartLensGrad" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0%" stopColor="#FF85B3" stopOpacity="0.86" />
        <Stop offset="100%" stopColor="#DB2777" stopOpacity="0.78" />
      </LinearGradient>
    </Defs>
  );
}

function renderAccessoryShape(id: AccessoryId) {
  switch (id) {
    case 'crown_gold':
      return (
        <G>
          <Polygon
            points="-26,8 -20,-12 0,-6 20,-12 26,8"
            fill="#881337"
            stroke="#262B44"
            strokeWidth="2"
          />
          <Polygon
            points="-31,10 -37,-17 -13,-4 0,-25 13,-4 37,-17 31,10"
            fill="url(#goldGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M -27,6 L -31,-9 M 0,-19 L 0,4 M 27,6 L 31,-9" stroke="#FFF9D6" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
          <Rect x="-31" y="7" width="62" height="8" rx="3.5" fill="url(#goldBandGrad)" stroke="#262B44" strokeWidth="2.5" />
          <Circle cx="0" cy="-6" r="4.8" fill="#FF3B5C" stroke="#262B44" strokeWidth="2" />
          <Circle cx="-18" cy="-2" r="3.4" fill="#10B981" stroke="#262B44" strokeWidth="1.8" />
          <Circle cx="18" cy="-2" r="3.4" fill="#3B82F6" stroke="#262B44" strokeWidth="1.8" />
          <Circle cx="-1.3" cy="-7.6" r="1.4" fill="#FFFFFF" />
          <Circle cx="-19" cy="-3.2" r="1" fill="#FFFFFF" />
          <Circle cx="17" cy="-3.2" r="1" fill="#FFFFFF" />
          <Circle cx="0" cy="-26.5" r="2.6" fill="#FFF7B8" stroke="#262B44" strokeWidth="1.8" />
          <Circle cx="-37" cy="-18.5" r="2.2" fill="#FFF7B8" stroke="#262B44" strokeWidth="1.6" />
          <Circle cx="37" cy="-18.5" r="2.2" fill="#FFF7B8" stroke="#262B44" strokeWidth="1.6" />
        </G>
      );

    case 'hat_party':
      return (
        <G>
          <Polygon
            points="-20,12 0,-24 20,12"
            fill="url(#partyConeGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M -13,2 L 13,5" stroke="#FF5C8A" strokeWidth="4.2" strokeLinecap="round" />
          <Path d="M -7,-9 L 7,-6" stroke="#38BDF8" strokeWidth="3.6" strokeLinecap="round" />
          <Circle cx="-5" cy="-15" r="1.8" fill="#FFFFFF" opacity="0.7" />
          <Circle cx="6" cy="-1" r="1.8" fill="#A7F3D0" />
          <Circle cx="0" cy="-26" r="5.6" fill="#FF477E" stroke="#262B44" strokeWidth="2.4" />
          <Circle cx="-1.7" cy="-27.7" r="1.7" fill="#FFFFFF" />
          <Ellipse cx="0" cy="12" rx="20" ry="4.5" fill="#4ADE80" stroke="#262B44" strokeWidth="2.5" />
          <Circle cx="-11" cy="12" r="2.2" fill="#FFF7B8" />
          <Circle cx="0" cy="12.5" r="2.2" fill="#FFF7B8" />
          <Circle cx="11" cy="12" r="2.2" fill="#FFF7B8" />
        </G>
      );

    case 'flower_pin':
      return (
        <G>
          <Path d="M 8,6 Q 19,2 18,12 Q 9,14 6,8 Z" fill="#4ADE80" stroke="#262B44" strokeWidth="2" strokeLinejoin="round" />
          <Circle cx="0" cy="-10.5" r="7.8" fill="url(#sakuraPetalGrad)" stroke="#262B44" strokeWidth="2.3" />
          <Circle cx="10" cy="-3" r="7.8" fill="url(#sakuraPetalGrad)" stroke="#262B44" strokeWidth="2.3" />
          <Circle cx="6.2" cy="8.2" r="7.8" fill="url(#sakuraPetalGrad)" stroke="#262B44" strokeWidth="2.3" />
          <Circle cx="-6.2" cy="8.2" r="7.8" fill="url(#sakuraPetalGrad)" stroke="#262B44" strokeWidth="2.3" />
          <Circle cx="-10" cy="-3" r="7.8" fill="url(#sakuraPetalGrad)" stroke="#262B44" strokeWidth="2.3" />
          <Circle cx="0" cy="0" r="5.8" fill="#FDE047" stroke="#262B44" strokeWidth="2.1" />
          <Circle cx="-1.6" cy="-1.6" r="1.7" fill="#FFFFFF" />
        </G>
      );

    case 'beret_artist':
      return (
        <G transform="translate(2, 2)">
          <Path d="M -2,-20 L 2,-26" stroke="#262B44" strokeWidth="3.2" strokeLinecap="round" />
          <Path
            d="M -32,6 C -37,-10 -18,-22 4,-21 C 26,-20 38,-6 32,7 C 20,13 -20,13 -32,6 Z"
            fill="url(#beretGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path
            d="M -23,-6 C -15,-14 2,-16 14,-13"
            fill="none"
            stroke="#FDA4AF"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.65"
          />
          <Path
            d="M -26,7 C -10,12 10,12 26,7"
            fill="none"
            stroke="#262B44"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </G>
      );

    case 'headphones_gamer':
      return (
        <G transform="translate(0, 14)">
          <Path
            d="M -42,16 C -42,-22 42,-22 42,16"
            fill="none"
            stroke="url(#headphoneBandGrad)"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <Path
            d="M -42,16 C -42,-22 42,-22 42,16"
            fill="none"
            stroke="#262B44"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <Path
            d="M -22,-8 C -8,-14 8,-14 22,-8"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.85"
          />
          <Rect x="-50" y="10" width="14" height="26" rx="7" fill="#334155" stroke="#262B44" strokeWidth="2.6" />
          <Rect x="-47" y="15" width="7" height="16" rx="3.5" fill="#38BDF8" opacity="0.9" />
          <Rect x="36" y="10" width="14" height="26" rx="7" fill="#334155" stroke="#262B44" strokeWidth="2.6" />
          <Rect x="40" y="15" width="7" height="16" rx="3.5" fill="#38BDF8" opacity="0.9" />
        </G>
      );

    case 'cap_sport':
      return (
        <G transform="translate(0, 2)">
          <Path
            d="M -29,6 C -29,-15 -14,-22 0,-22 C 14,-22 29,-15 29,6 Z"
            fill="url(#capGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M 0,-22 L 0,4" stroke="#1E3A8A" strokeWidth="1.8" opacity="0.45" />
          <Circle cx="0" cy="-23" r="2.8" fill="#FDE047" stroke="#262B44" strokeWidth="2" />
          <Circle cx="0" cy="-7" r="5" fill="#F8FAFC" stroke="#262B44" strokeWidth="2" />
          <Path
            d="M -30,5 C -12,13 22,15 41,8 C 43,5 36,1 26,1 C 10,2 -14,2 -30,5 Z"
            fill="#1E40AF"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M 6,7 C 18,8 28,7 36,5" fill="none" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </G>
      );

    case 'glasses_round':
      return (
        <G>
          <Path d="M -9,-1 Q 0,-6 9,-1" fill="none" stroke="#262B44" strokeWidth="3.2" strokeLinecap="round" />
          <Path d="M -44,0 L -51,-3" stroke="#262B44" strokeWidth="3.2" strokeLinecap="round" />
          <Path d="M 44,0 L 51,-3" stroke="#262B44" strokeWidth="3.2" strokeLinecap="round" />

          <Circle cx="-26.5" cy="0" r="18" fill="url(#glassReflectionGrad)" stroke="#262B44" strokeWidth="3.4" />
          <Circle cx="-26.5" cy="0" r="15.2" fill="none" stroke="#F59E0B" strokeWidth="1.2" opacity="0.65" />
          <Path d="M -35,-9 L -22,-1" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.92" />
          <Circle cx="-17" cy="8" r="1.6" fill="#FFFFFF" opacity="0.88" />

          <Circle cx="26.5" cy="0" r="18" fill="url(#glassReflectionGrad)" stroke="#262B44" strokeWidth="3.4" />
          <Circle cx="26.5" cy="0" r="15.2" fill="none" stroke="#F59E0B" strokeWidth="1.2" opacity="0.65" />
          <Path d="M 18,-9 L 31,-1" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.92" />
          <Circle cx="36" cy="8" r="1.6" fill="#FFFFFF" opacity="0.88" />
        </G>
      );

    case 'glasses_cool':
      return (
        <G transform="scale(1.13)">
          <Path d="M -38,-6 L -9,-6 C -7,2 -8,12 -24,13 C -38,13 -40,4 -38,-6 Z" fill="url(#sunglassLensGrad)" />
          <Path d="M -34,-3 L -20,9" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          <Path d="M -27,-4 L -18,4" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />

          <Path d="M 9,-6 L 38,-6 C 40,4 38,13 24,13 C 8,12 7,2 9,-6 Z" fill="url(#sunglassLensGrad)" />
          <Path d="M 14,-3 L 28,9" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          <Path d="M 21,-4 L 30,4" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />

          <Path
            d="M -42,-7 L -9,-7 L -5,-4 L 5,-4 L 9,-7 L 42,-7 C 45,-3 43,14 24,15 C 8,16 6,7 4,3 L -4,3 C -6,7 -8,16 -24,15 C -43,14 -45,-3 -42,-7 Z"
            fill="none"
            stroke="#262B44"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <Circle cx="-39" cy="-5" r="1.5" fill="#FFF2A3" />
          <Circle cx="39" cy="-5" r="1.5" fill="#FFF2A3" />
        </G>
      );

    case 'glasses_heart':
      return (
        <G>
          <Path d="M -9,-2 Q 0,-6 9,-2" fill="none" stroke="#EC4899" strokeWidth="3.2" strokeLinecap="round" />
          <Path d="M -43,-3 L -50,-5" stroke="#EC4899" strokeWidth="3" strokeLinecap="round" />
          <Path d="M 43,-3 L 50,-5" stroke="#EC4899" strokeWidth="3" strokeLinecap="round" />
          <Path
            d="M -26,14 C -39,5 -44,-5 -37,-12 C -32,-16 -27,-12 -26,-8 C -25,-12 -20,-16 -15,-12 C -8,-5 -13,5 -26,14 Z"
            fill="url(#heartLensGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M -35,-8 C -33,-10 -30,-10 -29,-8" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
          <Path
            d="M 26,14 C 13,5 8,-5 15,-12 C 20,-16 25,-12 26,-8 C 27,-12 32,-16 37,-12 C 44,-5 39,5 26,14 Z"
            fill="url(#heartLensGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M 17,-8 C 19,-10 22,-10 23,-8" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
        </G>
      );

    case 'monocle_gold':
      return (
        <G>
          <Circle cx="25" cy="-1" r="17.5" fill="url(#glassReflectionGrad)" stroke="url(#goldGrad)" strokeWidth="4.2" />
          <Circle cx="25" cy="-1" r="17.5" fill="none" stroke="#262B44" strokeWidth="1.5" />
          <Path d="M 16,-9 L 28,-2" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.92" />
          <Circle cx="33" cy="7" r="1.5" fill="#FFFFFF" opacity="0.88" />
          <Path d="M 42,2 C 46,14 44,27 37,35" fill="none" stroke="#E09F00" strokeWidth="2.2" strokeDasharray="3 2.5" strokeLinecap="round" />
          <Circle cx="42.5" cy="1" r="2.8" fill="#FFD23F" stroke="#262B44" strokeWidth="1.6" />
        </G>
      );

    case 'bowtie_red':
      return (
        <G>
          <Polygon
            points="-24,-12 0,-2 -24,12 -27,0"
            fill="url(#redGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M -18,-5 L -7,-1 M -18,5 L -7,1" stroke="#9F1239" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
          <Polygon
            points="24,-12 0,-2 24,12 27,0"
            fill="url(#redGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M 18,-5 L 7,-1 M 18,5 L 7,1" stroke="#9F1239" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
          <Rect x="-7" y="-7" width="14" height="14" rx="4.5" fill="#FF4757" stroke="#262B44" strokeWidth="2.8" />
          <Circle cx="-1.8" cy="-2.2" r="1.8" fill="#FFD1D1" />
        </G>
      );

    case 'scarf_cozy':
      return (
        <G>
          <Path
            d="M 10,11 L 15,36 C 15,39 27,39 27,36 L 25,11 Z"
            fill="url(#scarfGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M 12,20 L 25,20" stroke="#FFF3D6" strokeWidth="3.2" />
          <Path d="M 14,28 L 26,28" stroke="#FFF3D6" strokeWidth="3.2" />
          <Path d="M 17,37 L 17,41 M 21,37 L 21,41 M 25,37 L 25,41" stroke="#262B44" strokeWidth="2" strokeLinecap="round" />
          <Path
            d="M -35,-4 C -12,9 12,9 35,-4 C 41,4 33,14 20,16 C 0,18 -20,16 -37,6 Z"
            fill="url(#scarfGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M -17,3 L -13,14" stroke="#FFF3D6" strokeWidth="3.5" strokeLinecap="round" />
          <Path d="M 6,5 L 10,14" stroke="#FFF3D6" strokeWidth="3.5" strokeLinecap="round" />
        </G>
      );

    case 'bandana_star':
      return (
        <G>
          <Path
            d="M -33,-3 C -12,7 12,7 33,-3 L 26,11 L 0,25 L -26,11 Z"
            fill="url(#bandanaGrad)"
            stroke="#262B44"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <Path d="M -21,6 L 0,18 L 21,6" fill="none" stroke="#99F6E4" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <Polygon
            points="0,3 2.4,8.2 8,8.8 3.8,12.5 5,18 0,15 -5,18 -3.8,12.5 -8,8.8 -2.4,8.2"
            fill="#FDE047"
            stroke="#262B44"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </G>
      );
  }
}

export function AccessoryPreview({ id, size = 56 }: { id: AccessoryId; size?: number }) {
  return (
    <View style={[accessoryOverlayStyles.previewWrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="-56 -48 112 96">
        <AccessoryDefs />
        {renderAccessoryShape(id)}
      </Svg>
    </View>
  );
}

export default function AccessoryOverlay({ equipped, size, stageId = 1 }: Props) {
  const hasHead = !!equipped.head;
  const hasFace = !!equipped.face;
  const hasNeck = !!equipped.neck;

  if (!hasHead && !hasFace && !hasNeck) return null;

  const cfg = PET_MOTION_TRACKS[stageId] ?? PET_MOTION_TRACKS[1];
  const [hx, hy] = cfg.headAnchor;
  const [flx, fly] = cfg.flowerAnchor;
  const [fx, fy] = cfg.faceAnchor;
  const [nx, ny] = cfg.neckAnchor;

  return (
    <View pointerEvents="none" style={[accessoryOverlayStyles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 220 220" style={accessoryOverlayStyles.svg}>
        <AccessoryDefs />

        {equipped.head === 'crown_gold' && (
          <G transform={`translate(${hx}, ${hy})`}>{renderAccessoryShape('crown_gold')}</G>
        )}
        {equipped.head === 'hat_party' && (
          <G transform={`translate(${hx}, ${hy + 2})`}>{renderAccessoryShape('hat_party')}</G>
        )}
        {equipped.head === 'flower_pin' && (
          <G transform={`translate(${flx}, ${fly})`}>{renderAccessoryShape('flower_pin')}</G>
        )}
        {equipped.head === 'beret_artist' && (
          <G transform={`translate(${hx}, ${hy + 3})`}>{renderAccessoryShape('beret_artist')}</G>
        )}
        {equipped.head === 'headphones_gamer' && (
          <G transform={`translate(${hx}, ${hy + 4})`}>{renderAccessoryShape('headphones_gamer')}</G>
        )}
        {equipped.head === 'cap_sport' && (
          <G transform={`translate(${hx}, ${hy + 3})`}>{renderAccessoryShape('cap_sport')}</G>
        )}

        {equipped.face === 'glasses_round' && (
          <G transform={`translate(${fx}, ${fy})`}>{renderAccessoryShape('glasses_round')}</G>
        )}
        {equipped.face === 'glasses_cool' && (
          <G transform={`translate(${fx}, ${fy})`}>{renderAccessoryShape('glasses_cool')}</G>
        )}
        {equipped.face === 'glasses_heart' && (
          <G transform={`translate(${fx}, ${fy})`}>{renderAccessoryShape('glasses_heart')}</G>
        )}
        {equipped.face === 'monocle_gold' && (
          <G transform={`translate(${fx}, ${fy})`}>{renderAccessoryShape('monocle_gold')}</G>
        )}

        {equipped.neck === 'bowtie_red' && (
          <G transform={`translate(${nx}, ${ny})`}>{renderAccessoryShape('bowtie_red')}</G>
        )}
        {equipped.neck === 'scarf_cozy' && (
          <G transform={`translate(${nx}, ${ny - 2})`}>{renderAccessoryShape('scarf_cozy')}</G>
        )}
        {equipped.neck === 'bandana_star' && (
          <G transform={`translate(${nx}, ${ny - 1})`}>{renderAccessoryShape('bandana_star')}</G>
        )}
      </Svg>
    </View>
  );
}
