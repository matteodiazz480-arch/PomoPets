import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { playSound } from '../audio/sounds';
import { AccessoryPreview } from '../components/AccessoryOverlay';
import FittedImageBackground from '../components/FittedImageBackground';
import FoodChip from '../components/FoodChip';
import PetAvatar from '../components/PetAvatar';
import RenameModal from '../components/RenameModal';
import StatBar from '../components/StatBar';
import { useGame } from '../context/GameContext';
import { ACCESSORIES, getAccessoryById, type AccessoryId } from '../data/accessories';
import { SHOP_FOODS, type FoodId } from '../data/food';
import { getStageForLevel } from '../data/pets';
import { colors, petCareScreenStyles } from '../style';

const ROOM_BACKGROUND = require('../../Pets/fondo1.jpg');
const SHEET_PADDING_H = 24;

type CareTab = 'feed' | 'wardrobe';

export default function PetCareScreen() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const desktop = width >= 900;
  const petSize = desktop
    ? Math.min(420, height * 0.46, (width - 328) * 0.4)
    : Math.max(152, Math.min(196, height * 0.23, width * 0.5));
  const statTrackWidth = desktop
    ? Math.max(120, Math.min(340, (width - 328) * 0.42 - 56))
    : Math.min(520, width) - SHEET_PADDING_H * 2;

  const {
    state,
    level,
    feedPet,
    equipAccessory,
    unequipAccessory,
    setPetName,
  } = useGame();
  const [feedSignal, setFeedSignal] = useState(0);
  const [renameVisible, setRenameVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<CareTab>('feed');
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  const wardrobeScrollY = useRef(0);
  const sheetTranslateY = useRef(new Animated.Value(0)).current;
  const petDropY = useRef(new Animated.Value(0)).current;
  const collapseOffset = Math.max(380, height * 0.65);
  const mobileRestDrop = Math.max(120, Math.min(220, height * 0.22));

  const stage = getStageForLevel(level);
  const displayName = state.petName ?? stage.name;
  const ownedFoods = SHOP_FOODS.filter((f) => (state.inventory[f.id] ?? 0) > 0);
  const ownedAccessoriesList = ACCESSORIES.filter((a) => (state.ownedAccessories ?? []).includes(a.id));

  const animateSheet = (collapsed: boolean) => {
    setSheetCollapsed(collapsed);
    Animated.parallel([
      Animated.spring(sheetTranslateY, {
        toValue: collapsed ? collapseOffset : 0,
        friction: 8,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.spring(petDropY, {
        toValue: collapsed ? mobileRestDrop : 0,
        friction: 8,
        tension: 110,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const sheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => {
          if (desktop) return false;
          const isVertical = Math.abs(gesture.dy) > 10 && Math.abs(gesture.dy) > Math.abs(gesture.dx) * 1.1;
          if (!isVertical) return false;
          if (!sheetCollapsed && gesture.dy > 0) {
            return activeTab !== 'wardrobe' || wardrobeScrollY.current <= 2;
          }
          return false;
        },
        onPanResponderMove: (_, gesture) => {
          if (gesture.dy > 0) {
            sheetTranslateY.setValue(gesture.dy);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 55 || gesture.vy > 0.45) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            playSound('tap');
            animateSheet(true);
          } else {
            animateSheet(false);
          }
        },
        onPanResponderTerminate: () => {
          animateSheet(false);
        },
      }),
    [desktop, sheetCollapsed, activeTab, collapseOffset, mobileRestDrop]
  );

  const collapsedPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => !desktop && gesture.dy < -10,
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy < -25 || gesture.vy < -0.3) {
            playSound('tap');
            animateSheet(false);
          }
        },
      }),
    [desktop]
  );

  const handleFeed = (id: FoodId) => {
    const ok = feedPet(id);
    if (ok) {
      setFeedSignal((s) => s + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  };

  const toggleAccessory = (accId: AccessoryId) => {
    const acc = getAccessoryById(accId);
    if (!acc) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const isEquipped = state.equippedAccessories?.[acc.category] === accId;
    if (isEquipped) {
      unequipAccessory(acc.category);
    } else {
      equipAccessory(accId);
    }
  };

  return (
    <FittedImageBackground
      source={ROOM_BACKGROUND}
      aspectRatio={1536 / 2752}
      backgroundColor={colors.appBg}
      coverOnDesktop={desktop}
    >
      <View style={[petCareScreenStyles.content, desktop && petCareScreenStyles.desktopContent]}>
        {desktop && (
          <View style={[petCareScreenStyles.header, petCareScreenStyles.desktopHeader, { paddingTop: insets.top + 14 }]}>
            <Text style={[petCareScreenStyles.headerTitle, petCareScreenStyles.desktopHeaderTitle]}>Mi Mascota</Text>
          </View>
        )}

        <View style={[petCareScreenStyles.desktopLayout, desktop && petCareScreenStyles.desktopLayoutWide]}>
          <Animated.View
            style={[
              petCareScreenStyles.stageArea,
              desktop ? petCareScreenStyles.desktopStageAreaShift : petCareScreenStyles.mobileStageAreaShift,
              !desktop && {
                paddingTop: insets.top + 8,
                paddingBottom: Math.round(height * (activeTab === 'feed' ? 0.40 : 0.58)),
                transform: [{ translateY: petDropY }],
              },
            ]}
          >
            <PetAvatar
              stageId={stage.id}
              eyesOpen={stage.eyesOpen}
              eyesClosed={stage.eyesClosed}
              animation={stage.animation}
              videoWebm={stage.videoWebm}
              size={petSize}
              feedSignal={feedSignal}
              equipped={state.equippedAccessories}
            />
            <TouchableOpacity style={petCareScreenStyles.nameBadge} activeOpacity={0.7} onPress={() => setRenameVisible(true)}>
              <Text style={petCareScreenStyles.petName}>{displayName}</Text>
              <Ionicons name="pencil" size={12} color={colors.textSecondary} style={petCareScreenStyles.petNameIcon} />
            </TouchableOpacity>
          </Animated.View>

          <Animated.View
            {...(!desktop ? sheetPanResponder.panHandlers : {})}
            pointerEvents={!desktop && sheetCollapsed ? 'none' : 'auto'}
            style={[
              petCareScreenStyles.sheet,
              desktop && petCareScreenStyles.desktopSheet,
              !desktop && petCareScreenStyles.mobileSheetOverlay,
              !desktop && { maxHeight: Math.max(320, height * 0.62) },
              { paddingBottom: desktop ? 24 : insets.bottom + 92 },
              !desktop && {
                transform: [{ translateY: sheetTranslateY }],
                opacity: sheetCollapsed ? 0 : 1,
              },
            ]}
          >
            {!desktop && (
              <TouchableOpacity
                style={petCareScreenStyles.sheetHandleHit}
                activeOpacity={0.7}
                onPress={() => {
                  playSound('tap');
                  animateSheet(true);
                }}
              >
                <View style={[petCareScreenStyles.sheetHandle, { marginBottom: 4 }]} />
              </TouchableOpacity>
            )}

            <View style={petCareScreenStyles.statsRow}>
              <StatBar
                icon="🍗"
                label="Hambre"
                value={state.hunger}
                fillColor={colors.hunger}
                trackWidth={statTrackWidth}
              />
              <StatBar
                icon="💛"
                label="Felicidad"
                value={state.happiness}
                fillColor={colors.happiness}
                trackWidth={statTrackWidth}
              />
            </View>

            <View style={petCareScreenStyles.tabBar}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setActiveTab('feed');
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                }}
                style={[petCareScreenStyles.tabButton, activeTab === 'feed' && petCareScreenStyles.tabButtonActive]}
              >
                <Ionicons
                  name="fast-food-outline"
                  size={16}
                  color={activeTab === 'feed' ? colors.primaryDark : '#64748B'}
                />
                <Text style={[petCareScreenStyles.tabText, activeTab === 'feed' && petCareScreenStyles.tabTextActive]}>
                  Comida
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setActiveTab('wardrobe');
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                }}
                style={[petCareScreenStyles.tabButton, activeTab === 'wardrobe' && petCareScreenStyles.tabButtonActive]}
              >
                <Ionicons
                  name="color-palette-outline"
                  size={16}
                  color={activeTab === 'wardrobe' ? colors.primaryDark : '#64748B'}
                />
                <Text style={[petCareScreenStyles.tabText, activeTab === 'wardrobe' && petCareScreenStyles.tabTextActive]}>
                  Ropero
                </Text>
              </TouchableOpacity>
            </View>

            {activeTab === 'feed' && (
              <View style={petCareScreenStyles.tabContent}>
                {ownedFoods.length === 0 ? (
                  <View style={petCareScreenStyles.emptyContainer}>
                    <Ionicons name="basket-outline" size={32} color={colors.textSecondary} style={{ marginBottom: 6 }} />
                    <Text style={[petCareScreenStyles.foodEmpty, desktop && petCareScreenStyles.desktopFoodEmpty]}>
                      No tienes comida en tu inventario. Visita la Tienda para comprar ricos snacks.
                    </Text>
                  </View>
                ) : (
                  <View style={petCareScreenStyles.foodChipsRow}>
                    {ownedFoods.map((food) => (
                      <FoodChip
                        key={food.id}
                        icon={food.icon}
                        count={state.inventory[food.id] ?? 0}
                        onFeed={() => handleFeed(food.id)}
                      />
                    ))}
                  </View>
                )}
              </View>
            )}

            {activeTab === 'wardrobe' && (
              <View
                style={[
                  petCareScreenStyles.wardrobeTabContent,
                  { maxHeight: desktop ? 320 : Math.max(150, Math.round(height * 0.62) - 250 - insets.bottom) },
                ]}
              >
                <ScrollView
                  horizontal={false}
                  nestedScrollEnabled
                  showsVerticalScrollIndicator={false}
                  scrollEventThrottle={16}
                  onScroll={(e) => {
                    wardrobeScrollY.current = e.nativeEvent.contentOffset.y;
                  }}
                  style={petCareScreenStyles.wardrobeScroll}
                  contentContainerStyle={petCareScreenStyles.wardrobeContainer}
                >
                  <Text style={petCareScreenStyles.wardrobeSubtitle}>
                    Toca un accesorio para ponérselo o quitárselo a tu mascota:
                  </Text>
                  <View style={petCareScreenStyles.accessoriesGrid}>
                    {ownedAccessoriesList.map((acc) => {
                      const isEquipped = state.equippedAccessories?.[acc.category] === acc.id;
                      return (
                        <TouchableOpacity
                          key={acc.id}
                          activeOpacity={0.75}
                          onPress={() => toggleAccessory(acc.id)}
                          style={[
                            petCareScreenStyles.accCard,
                            isEquipped && petCareScreenStyles.accCardEquipped,
                          ]}
                        >
                          <View style={petCareScreenStyles.accPreviewBox}>
                            <AccessoryPreview id={acc.id} size={46} />
                          </View>
                          <Text style={petCareScreenStyles.accName} numberOfLines={1}>
                            {acc.name}
                          </Text>
                          <View
                            style={[
                              petCareScreenStyles.accBadge,
                              isEquipped ? petCareScreenStyles.accBadgeEquipped : petCareScreenStyles.accBadgeUnequipped,
                            ]}
                          >
                            <Text
                              style={[
                                petCareScreenStyles.accBadgeText,
                                isEquipped && petCareScreenStyles.accBadgeTextEquipped,
                              ]}
                            >
                              {isEquipped ? '✓ Puesto' : 'Poner'}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
            )}
          </Animated.View>
        </View>

        {!desktop && sheetCollapsed && (
          <View
            {...collapsedPanResponder.panHandlers}
            style={[petCareScreenStyles.collapsedSheetBar, { bottom: insets.bottom + 88 }]}
          >
            <TouchableOpacity
              style={{ alignItems: 'center', width: '100%' }}
              activeOpacity={0.8}
              onPress={() => {
                playSound('tap');
                animateSheet(false);
              }}
            >
              <View style={[petCareScreenStyles.sheetHandle, { marginBottom: 4 }]} />
              <Text style={petCareScreenStyles.collapsedSheetText}>
                Abrir {activeTab === 'wardrobe' ? 'Ropero' : 'Comida'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <RenameModal
        visible={renameVisible}
        initialName={displayName}
        onSave={setPetName}
        onClose={() => setRenameVisible(false)}
      />
    </FittedImageBackground>
  );
}
