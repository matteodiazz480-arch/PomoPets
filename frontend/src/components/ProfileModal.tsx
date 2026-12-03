import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { playSound } from '../audio/sounds';
import { useGame } from '../context/GameContext';
import { levelFromTotalXp } from '../data/progression';
import {
  registerSecureAccount,
  sanitizeDisplayName,
  syncPlayerScore,
} from '../services/firebase';
import { colors, profileModalStyles } from '../style';
import BlurredModal from './BlurredModal';

type Props = {
  visible: boolean;
  onClose: () => void;
};

async function compressAssetToTinyDataUri(asset: ImagePicker.ImagePickerAsset): Promise<string> {
  if (typeof document !== 'undefined') {
    const src =
      asset.uri ||
      (asset.base64
        ? asset.base64.startsWith('data:')
          ? asset.base64
          : `data:image/jpeg;base64,${asset.base64}`
        : '');

    if (src) {
      return new Promise((resolve) => {
        const img = new (window as any).Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const targetSize = 96;
          const canvas = document.createElement('canvas');
          canvas.width = targetSize;
          canvas.height = targetSize;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const minSide = Math.min(img.width || targetSize, img.height || targetSize);
            const sx = ((img.width || targetSize) - minSide) / 2;
            const sy = ((img.height || targetSize) - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
            resolve(canvas.toDataURL('image/jpeg', 0.55));
          } else {
            resolve(src);
          }
        };
        img.onerror = () => resolve(src);
        img.src = src;
      });
    }
  }

  if (asset.base64) {
    const raw = asset.base64;
    return raw.startsWith('data:') ? raw : `data:image/jpeg;base64,${raw}`;
  }

  try {
    const response = await fetch(asset.uri);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(asset.uri);
      reader.readAsDataURL(blob);
    });
  } catch {
    return asset.uri;
  }
}

export default function ProfileModal({ visible, onClose }: Props) {
  const { state, setPlayerName, setPhotoUrl, linkSecureAccount, reopenOnboarding, logoutAccount } = useGame();
  const [name, setName] = useState(state.playerName || '');
  const [photoPreview, setPhotoPreview] = useState<string | null>(state.photoUrl || null);
  const [loadingImage, setLoadingImage] = useState(false);

  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkEmail, setLinkEmail] = useState('');
  const [linkPassword, setLinkPassword] = useState('');
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(state.playerName || '');
      setPhotoPreview(state.photoUrl || null);
      setShowLinkForm(false);
      setLinkError(null);
    }
  }, [visible, state.playerName, state.photoUrl]);

  const publishProfileInBackground = (nextName: string, nextPhoto: string) => {
    syncPlayerScore({
      id: state.playerId || 'player_default',
      name: nextName,
      petName: state.petName || 'Cornolín',
      level: levelFromTotalXp(state.totalXp).level,
      totalXp: state.totalXp,
      minutesStudied: state.minutesStudiedTotal,
      streak: state.streak,
      photoUrl: nextPhoto,
    }).catch(() => {});
  };

  const handlePickImage = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      playSound('tap');
      setLoadingImage(true);

      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        setLoadingImage(false);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.12,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const dataUri = await compressAssetToTinyDataUri(result.assets[0]);
        setPhotoPreview(dataUri);
        setPhotoUrl(dataUri);
        publishProfileInBackground(sanitizeDisplayName(name) || state.playerName || 'Jugador', dataUri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        playSound('success');
      }
    } finally {
      setLoadingImage(false);
    }
  };

  const handleRemovePhoto = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    playSound('tap');
    setPhotoPreview(null);
    setPhotoUrl(null);
    publishProfileInBackground(sanitizeDisplayName(name) || state.playerName || 'Jugador', '');
  };

  const handleLinkAccount = async () => {
    if (linking) return;
    setLinkError(null);
    setLinking(true);
    const cleanName = sanitizeDisplayName(name) || state.playerName || 'Jugador';
    const res = await registerSecureAccount({
      email: linkEmail,
      password: linkPassword,
      displayName: cleanName,
      initialState: { ...state, playerName: cleanName, photoUrl: photoPreview },
    });
    setLinking(false);
    if (!res.ok || !res.user) {
      setLinkError(res.error || 'No se pudo vincular la cuenta.');
      playSound('denied');
      return;
    }
    linkSecureAccount(res.user);
    setShowLinkForm(false);
    playSound('success');
  };

  const handleSave = () => {
    const trimmed = sanitizeDisplayName(name) || state.playerName || 'Jugador';
    const activePhoto = photoPreview ?? '';

    setPlayerName(trimmed);
    setPhotoUrl(photoPreview);
    publishProfileInBackground(trimmed, activePhoto);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    playSound('success');
    onClose();
  };

  return (
    <BlurredModal visible={visible} onClose={onClose} align="center">
      <View style={profileModalStyles.sheet}>
        <TouchableOpacity
          style={profileModalStyles.closeBtn}
          onPress={onClose}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="close" size={18} color={colors.textPrimary} />
        </TouchableOpacity>

        <Text style={profileModalStyles.title}>Perfil de Jugador</Text>
        <Text style={profileModalStyles.subtitle}>
          Personaliza tu perfil y mantén tu progreso seguro
        </Text>

        <View style={profileModalStyles.avatarSection}>
          <TouchableOpacity activeOpacity={0.85} onPress={handlePickImage} style={profileModalStyles.avatarWrap}>
            {photoPreview ? (
              <Image source={{ uri: photoPreview }} style={profileModalStyles.avatarImage} />
            ) : (
              <View style={profileModalStyles.avatarPlaceholder}>
                <Ionicons name="person" size={42} color="#94A3B8" />
              </View>
            )}
            <View style={profileModalStyles.cameraBadge}>
              <Ionicons name="camera" size={14} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          <View style={profileModalStyles.photoActions}>
            <TouchableOpacity
              style={profileModalStyles.uploadBtn}
              activeOpacity={0.85}
              onPress={handlePickImage}
              disabled={loadingImage}
            >
              {loadingImage ? (
                <ActivityIndicator size="small" color={colors.primaryDark} />
              ) : (
                <>
                  <Ionicons name="image-outline" size={15} color={colors.primaryDark} />
                  <Text style={profileModalStyles.uploadBtnText}>
                    {photoPreview ? 'Cambiar Foto' : 'Subir Foto'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {photoPreview && (
              <TouchableOpacity
                style={profileModalStyles.removePhotoBtn}
                activeOpacity={0.85}
                onPress={handleRemovePhoto}
              >
                <Text style={profileModalStyles.removePhotoText}>Quitar foto</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={profileModalStyles.inputSection}>
          <Text style={profileModalStyles.inputLabel}>Tu Nombre o Apodo Público:</Text>
          <TextInput
            style={profileModalStyles.textInput}
            value={name}
            onChangeText={setName}
            placeholder="Escribe tu nombre..."
            placeholderTextColor="#94A3B8"
            maxLength={24}
          />
        </View>

        <View style={profileModalStyles.accountSection}>
          {state.accountEmail ? (
            <>
              <View style={profileModalStyles.accountBadgeRow}>
                <Ionicons name="shield-checkmark" size={15} color={colors.success} />
                <Text style={profileModalStyles.accountBadgeText} numberOfLines={1}>
                  Cuenta segura · {state.accountEmail}
                </Text>
              </View>
              <View style={profileModalStyles.accountActionsRow}>
                <TouchableOpacity
                  style={profileModalStyles.secondaryActionBtn}
                  onPress={() => {
                    playSound('tap');
                    onClose();
                    reopenOnboarding();
                  }}
                >
                  <Ionicons name="sparkles-outline" size={13} color={colors.secondaryDark} />
                  <Text style={profileModalStyles.secondaryActionText}>Ajustar plan</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={profileModalStyles.secondaryActionBtn}
                  onPress={() => {
                    playSound('tap');
                    onClose();
                    logoutAccount();
                  }}
                >
                  <Ionicons name="log-out-outline" size={13} color="#DC2626" />
                  <Text style={profileModalStyles.dangerActionText}>Salir</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={profileModalStyles.accountActionsRow}>
                <TouchableOpacity
                  style={profileModalStyles.secondaryActionBtn}
                  onPress={() => {
                    playSound('tap');
                    setShowLinkForm((v) => !v);
                  }}
                >
                  <Ionicons name="shield-outline" size={13} color={colors.primaryDark} />
                  <Text style={profileModalStyles.secondaryActionText}>Vincular cuenta</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={profileModalStyles.secondaryActionBtn}
                  onPress={() => {
                    playSound('tap');
                    onClose();
                    reopenOnboarding();
                  }}
                >
                  <Ionicons name="sparkles-outline" size={13} color={colors.secondaryDark} />
                  <Text style={profileModalStyles.secondaryActionText}>Ajustar plan</Text>
                </TouchableOpacity>
              </View>

              {showLinkForm && (
                <>
                  <TextInput
                    style={profileModalStyles.inlineInput}
                    value={linkEmail}
                    onChangeText={setLinkEmail}
                    placeholder="Correo electrónico"
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                  <TextInput
                    style={profileModalStyles.inlineInput}
                    value={linkPassword}
                    onChangeText={setLinkPassword}
                    placeholder="Contraseña (mín. 6 caracteres)"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry
                    autoCapitalize="none"
                  />
                  {linkError && <Text style={profileModalStyles.inlineError}>{linkError}</Text>}
                  <TouchableOpacity
                    style={profileModalStyles.secondaryActionBtn}
                    onPress={handleLinkAccount}
                    disabled={linking}
                  >
                    {linking ? (
                      <ActivityIndicator size="small" color={colors.primaryDark} />
                    ) : (
                      <Text style={profileModalStyles.secondaryActionText}>Confirmar respaldo</Text>
                    )}
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </View>

        <TouchableOpacity
          style={profileModalStyles.saveBtn}
          activeOpacity={0.88}
          onPress={handleSave}
        >
          <Text style={profileModalStyles.saveBtnText}>Guardar Cambios</Text>
        </TouchableOpacity>
      </View>
    </BlurredModal>
  );
}
