import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initAdMob } from './src/ads/admob';
import { initAudio } from './src/audio/sounds';
import ErrorBoundary from './src/components/ErrorBoundary';
import { GameProvider, useGame } from './src/context/GameContext';
import RootNavigator from './src/navigation/RootNavigator';
import { requestNotificationPermissions } from './src/notifications/notifications';
import LoadScreen from './src/screens/LoadScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import './src/style/typography';
import { resolveAssetUri } from './src/utils/assetUri';

const FAVICON_ASSET = require('./assets/favicon.png');

function applyWebDocumentBranding() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  document.title = 'PomoPets';
  const href = resolveAssetUri(FAVICON_ASSET) ?? '/favicon.ico';
  const rels = ['icon', 'shortcut icon', 'apple-touch-icon'];
  rels.forEach((rel) => {
    let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = rel;
      document.head.appendChild(link);
    }
    link.type = 'image/png';
    link.href = href;
  });
}

function AppShell({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { loaded, state } = useGame();
  const [splashDone, setSplashDone] = useState(false);
  const ready = fontsLoaded && loaded;

  if (!splashDone || !ready) {
    return <LoadScreen ready={ready} onFinish={() => setSplashDone(true)} />;
  }

  if (!state.onboardingCompleted) {
    return (
      <>
        <StatusBar style="dark" />
        <OnboardingScreen />
      </>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <RootNavigator />
    </>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  useEffect(() => {
    applyWebDocumentBranding();
    initAudio();
    initAdMob();
    requestNotificationPermissions();
  }, []);

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <GameProvider>
          <AppShell fontsLoaded={fontsLoaded} />
        </GameProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
