import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { playSound } from '../audio/sounds';
import { useGame } from '../context/GameContext';
import { PET_POSES } from '../data/petPoses';
import {
  QUIZ_STEPS,
  buildIntelligentStudyPlan,
  type QuizAnswers,
  type QuizOption,
  type StudyPlan,
} from '../data/studyIntelligence';
import {
  getPasswordStrength,
  registerSecureAccount,
  sanitizeDisplayName,
  signInSecureAccount,
} from '../services/firebase';
import { colors, onboardingStyles } from '../style';

type FlowStep = 'welcome' | 'quiz' | 'summary' | 'login';

function AnimatedQuizOption({
  option,
  selected,
  index,
  stepKey,
  onSelect,
}: {
  option: QuizOption<any>;
  selected: boolean;
  index: number;
  stepKey: string;
  onSelect: () => void;
}) {
  const entrance = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    entrance.setValue(0);
    Animated.timing(entrance, {
      toValue: 1,
      duration: 240,
      delay: index * 45,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [stepKey, index, entrance]);

  useEffect(() => {
    if (selected) {
      Animated.sequence([
        Animated.spring(pressScale, { toValue: 1.025, friction: 5, tension: 240, useNativeDriver: true }),
        Animated.spring(pressScale, { toValue: 1, friction: 6, tension: 180, useNativeDriver: true }),
      ]).start();
    }
  }, [selected, pressScale]);

  const translateY = entrance.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });

  return (
    <Animated.View style={{ opacity: entrance, transform: [{ translateY }, { scale: pressScale }] }}>
      <TouchableOpacity
        style={[onboardingStyles.optionCard, selected && onboardingStyles.optionCardSelected]}
        activeOpacity={0.86}
        onPressIn={() => {
          Animated.spring(pressScale, { toValue: 0.97, friction: 8, tension: 260, useNativeDriver: true }).start();
        }}
        onPressOut={() => {
          Animated.spring(pressScale, { toValue: 1, friction: 5, tension: 200, useNativeDriver: true }).start();
        }}
        onPress={onSelect}
      >
        <View
          style={[
            onboardingStyles.optionIconBox,
            selected && onboardingStyles.optionIconBoxSelected,
          ]}
        >
          <Ionicons
            name={option.icon as any}
            size={24}
            color={selected ? colors.secondaryDark : colors.primaryDark}
          />
        </View>
        <View style={onboardingStyles.optionTextWrap}>
          <Text
            style={[
              onboardingStyles.optionTitle,
              selected && onboardingStyles.optionTitleSelected,
            ]}
          >
            {option.title}
          </Text>
          <Text style={onboardingStyles.optionSubtitle}>{option.subtitle}</Text>
        </View>
        {selected && (
          <Ionicons name="checkmark-circle" size={24} color={colors.secondaryDark} />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { state, completeOnboarding, restoreAccountSession } = useGame();

  const [mode, setMode] = useState<FlowStep>('welcome');
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [computedPlan, setComputedPlan] = useState<StudyPlan | null>(null);

  const [playerName, setPlayerName] = useState(state.playerName || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mascotPop = useRef(new Animated.Value(0.88)).current;
  const speechFade = useRef(new Animated.Value(0)).current;
  const welcomeBob = useRef(new Animated.Value(0)).current;

  const currentQuizStep = QUIZ_STEPS[stepIdx];
  const selectedOption = currentQuizStep ? answers[currentQuizStep.key] : undefined;
  const pwdStrength = useMemo(() => getPasswordStrength(password), [password]);

  useEffect(() => {
    if (mode === 'welcome') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(welcomeBob, {
            toValue: -6,
            duration: 1400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(welcomeBob, {
            toValue: 0,
            duration: 1400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }
  }, [mode, welcomeBob]);

  useEffect(() => {
    if (mode !== 'quiz') return;
    mascotPop.setValue(0.84);
    speechFade.setValue(0);
    Animated.parallel([
      Animated.spring(mascotPop, {
        toValue: 1,
        friction: 6,
        tension: 140,
        useNativeDriver: true,
      }),
      Animated.timing(speechFade, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [mode, stepIdx, mascotPop, speechFade]);

  const triggerFeedback = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } catch {}
    playSound('tap');
  };

  const handleSelectOption = (optionId: string) => {
    triggerFeedback();
    setAnswers((prev) => ({ ...prev, [currentQuizStep.key]: optionId }));
  };

  const handleNextQuizStep = () => {
    if (!selectedOption) return;
    triggerFeedback();
    if (stepIdx < QUIZ_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
      return;
    }
    const fullAnswers: QuizAnswers = {
      goal: answers.goal ?? 'exams',
      attentionSpan: answers.attentionSpan ?? 'medium',
      obstacle: answers.obstacle ?? 'procrastination',
      chronotype: answers.chronotype ?? 'afternoon',
      dailyCommitment: answers.dailyCommitment ?? 'steady',
    };
    const plan = buildIntelligentStudyPlan(fullAnswers);
    setComputedPlan(plan);
    setErrorMsg(null);
    playSound('success');
    setMode('summary');
  };

  const handleFinishWithAccount = async () => {
    if (!computedPlan || submitting) return;
    const trimmedEmail = email.trim();
    const cleanName = sanitizeDisplayName(playerName) || 'Estudiante';

    if (!trimmedEmail && !password) {
      triggerFeedback();
      completeOnboarding({ plan: computedPlan, playerName: cleanName });
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    const res = await registerSecureAccount({
      email: trimmedEmail,
      password,
      displayName: cleanName,
      initialState: {
        ...state,
        studyPlan: computedPlan,
        pomodoroMinutes: computedPlan.pomodoroMinutes,
        breakMinutes: computedPlan.breakMinutes,
      },
    });
    setSubmitting(false);

    if (!res.ok || !res.user) {
      setErrorMsg(res.error || 'No se pudo crear la cuenta.');
      playSound('denied');
      return;
    }

    playSound('success');
    completeOnboarding({
      plan: computedPlan,
      playerName: cleanName,
      authUser: res.user,
    });
  };

  const handleQuickStartWithoutAccount = () => {
    if (!computedPlan || submitting) return;
    triggerFeedback();
    const cleanName = sanitizeDisplayName(playerName) || '';
    completeOnboarding({ plan: computedPlan, playerName: cleanName });
  };

  const handleLogin = async () => {
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    const res = await signInSecureAccount({ email, password });
    setSubmitting(false);

    if (!res.ok || !res.user) {
      setErrorMsg(res.error || 'No pudimos iniciar sesión.');
      playSound('denied');
      return;
    }

    playSound('success');
    restoreAccountSession({ user: res.user, cloudState: res.cloudState });
  };

  const strengthColor =
    pwdStrength.score === 3 ? colors.success : pwdStrength.score === 2 ? colors.secondaryDark : colors.coinDark;

  if (mode === 'welcome') {
    return (
      <View style={onboardingStyles.root}>
        <View
          style={[
            onboardingStyles.safeWrap,
            { paddingTop: insets.top + 28, paddingBottom: Math.max(insets.bottom + 24, 32) },
          ]}
        >
          <View style={onboardingStyles.welcomeCenter}>
            <View style={onboardingStyles.welcomeMascotWrap}>
              <Animated.Image
                source={PET_POSES.wave}
                style={[onboardingStyles.welcomeMascot, { transform: [{ translateY: welcomeBob }] }]}
                resizeMode="contain"
              />
              <View style={onboardingStyles.welcomeFloorShadow} />
            </View>
            <Text style={onboardingStyles.welcomeBrand}>PomoPets</Text>
            <Text style={onboardingStyles.welcomeTagline}>
              La forma divertida, inteligente y efectiva de dominar tus hábitos de estudio.
            </Text>
          </View>

          <View style={onboardingStyles.bottomActions}>
            <TouchableOpacity
              style={onboardingStyles.primaryCta}
              activeOpacity={0.88}
              onPress={() => {
                triggerFeedback();
                setStepIdx(0);
                setMode('quiz');
              }}
            >
              <Text style={onboardingStyles.primaryCtaText}>Empezar ahora</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={onboardingStyles.secondaryCta}
              activeOpacity={0.88}
              onPress={() => {
                triggerFeedback();
                setErrorMsg(null);
                setMode('login');
              }}
            >
              <Text style={onboardingStyles.secondaryCtaText}>Ya tengo una cuenta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  if (mode === 'login') {
    return (
      <KeyboardAvoidingView
        style={onboardingStyles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            onboardingStyles.safeWrap,
            { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom + 24, 28) },
          ]}
        >
          <View style={onboardingStyles.headerBar}>
            <TouchableOpacity
              style={onboardingStyles.backBtn}
              activeOpacity={0.8}
              onPress={() => {
                triggerFeedback();
                setErrorMsg(null);
                setMode('welcome');
              }}
              accessibilityLabel="Volver"
            >
              <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={onboardingStyles.loginCenter}>
            <View style={onboardingStyles.loginHeader}>
              <Image source={PET_POSES.curious} style={onboardingStyles.loginMascot} resizeMode="contain" />
              <Text style={onboardingStyles.loginTitle}>¡Qué alegría verte!</Text>
              <Text style={onboardingStyles.loginSubtitle}>
                Ingresa con tu cuenta segura para recuperar tu mascota, progreso y plan personalizado.
              </Text>
            </View>

            <View style={onboardingStyles.formCard}>
              <View style={onboardingStyles.fieldGroup}>
                <Text style={onboardingStyles.fieldLabel}>Correo electrónico</Text>
                <View style={onboardingStyles.inputWrap}>
                  <TextInput
                    style={onboardingStyles.textInput}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="tu@correo.com"
                    placeholderTextColor="#A39485"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoCorrect={false}
                  />
                </View>
              </View>

              <View style={onboardingStyles.fieldGroup}>
                <Text style={onboardingStyles.fieldLabel}>Contraseña</Text>
                <View style={onboardingStyles.inputWrap}>
                  <TextInput
                    style={onboardingStyles.textInput}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Tu contraseña segura"
                    placeholderTextColor="#A39485"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={onboardingStyles.eyeBtn}
                    onPress={() => setShowPassword((v) => !v)}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {errorMsg && (
                <View style={onboardingStyles.errorBanner}>
                  <Ionicons name="shield-half-outline" size={16} color="#DC2626" />
                  <Text style={onboardingStyles.errorText}>{errorMsg}</Text>
                </View>
              )}
            </View>
          </View>

          <View style={onboardingStyles.bottomActions}>
            <TouchableOpacity
              style={[onboardingStyles.primaryCta, submitting && onboardingStyles.primaryCtaDisabled]}
              activeOpacity={0.88}
              disabled={submitting}
              onPress={handleLogin}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text style={onboardingStyles.primaryCtaText}>Iniciar sesión</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }

  if (mode === 'summary' && computedPlan) {
    const wantsAccount = Boolean(email.trim() || password.length > 0);
    return (
      <KeyboardAvoidingView
        style={onboardingStyles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            onboardingStyles.safeWrap,
            { paddingTop: insets.top + 14, paddingBottom: Math.max(insets.bottom + 18, 22) },
          ]}
        >
          <View style={onboardingStyles.headerBar}>
            <TouchableOpacity
              style={onboardingStyles.backBtn}
              activeOpacity={0.8}
              onPress={() => {
                triggerFeedback();
                setMode('quiz');
              }}
              accessibilityLabel="Volver al cuestionario"
            >
              <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
            </TouchableOpacity>
            <View style={onboardingStyles.progressTrack}>
              <View style={[onboardingStyles.progressFill, { width: '100%' }]}>
                <View style={onboardingStyles.progressShine} />
              </View>
            </View>
          </View>

          <ScrollView
            contentContainerStyle={onboardingStyles.summaryScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={onboardingStyles.summaryHero}>
              <Image source={PET_POSES.celebrate} style={onboardingStyles.summaryMascot} resizeMode="contain" />
              <View style={onboardingStyles.summaryBadge}>
                <Text style={onboardingStyles.summaryBadgeText}>{computedPlan.profileTitle}</Text>
              </View>
              <Text style={onboardingStyles.summaryTitle}>Tu Plan Inteligente está listo</Text>
            </View>

            <View style={onboardingStyles.metricsRow}>
              <View style={onboardingStyles.metricBox}>
                <Text style={onboardingStyles.metricValue}>{computedPlan.pomodoroMinutes} min</Text>
                <Text style={onboardingStyles.metricLabel}>Foco ideal</Text>
              </View>
              <View style={onboardingStyles.metricBox}>
                <Text style={onboardingStyles.metricValue}>{computedPlan.breakMinutes} min</Text>
                <Text style={onboardingStyles.metricLabel}>Descanso</Text>
              </View>
              <View style={onboardingStyles.metricBox}>
                <Text style={onboardingStyles.metricValue}>{computedPlan.dailyGoalMinutes} min</Text>
                <Text style={onboardingStyles.metricLabel}>Meta diaria</Text>
              </View>
            </View>

            <View style={onboardingStyles.strategyCard}>
              <View style={onboardingStyles.strategyHeader}>
                <Ionicons name="time-outline" size={15} color={colors.primaryDark} />
                <Text style={onboardingStyles.strategyTitle}>{computedPlan.chronotypeLabel}</Text>
              </View>
              <Text style={onboardingStyles.strategyText}>{computedPlan.strategyTip}</Text>
            </View>

            <View style={onboardingStyles.formCard}>
              <View style={onboardingStyles.fieldGroup}>
                <Text style={onboardingStyles.fieldLabel}>Tu nombre o apodo</Text>
                <View style={onboardingStyles.inputWrap}>
                  <TextInput
                    style={onboardingStyles.textInput}
                    value={playerName}
                    onChangeText={setPlayerName}
                    placeholder="¿Cómo quieres llamarte?"
                    placeholderTextColor="#A39485"
                    maxLength={24}
                  />
                </View>
              </View>

              <View style={onboardingStyles.securityHeader}>
                <Ionicons name="shield-checkmark" size={16} color={colors.success} />
                <Text style={onboardingStyles.securityTitle}>Guardar progreso con cuenta segura</Text>
              </View>

              <View style={onboardingStyles.fieldGroup}>
                <View style={onboardingStyles.inputWrap}>
                  <TextInput
                    style={onboardingStyles.textInput}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Correo electrónico (opcional)"
                    placeholderTextColor="#A39485"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoCorrect={false}
                  />
                </View>
              </View>

              <View style={onboardingStyles.fieldGroup}>
                <View style={onboardingStyles.inputWrap}>
                  <TextInput
                    style={onboardingStyles.textInput}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Crea una contraseña (mín. 6 caracteres)"
                    placeholderTextColor="#A39485"
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={onboardingStyles.eyeBtn}
                    onPress={() => setShowPassword((v) => !v)}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={18}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
                {password.length > 0 && (
                  <View style={onboardingStyles.strengthRow}>
                    <View style={onboardingStyles.strengthBars}>
                      {[1, 2, 3].map((bar) => (
                        <View
                          key={bar}
                          style={[
                            onboardingStyles.strengthSegment,
                            pwdStrength.score >= bar && { backgroundColor: strengthColor },
                          ]}
                        />
                      ))}
                    </View>
                    <Text style={[onboardingStyles.strengthLabel, { color: strengthColor }]}>
                      {pwdStrength.label}
                    </Text>
                  </View>
                )}
              </View>

              {errorMsg && (
                <View style={onboardingStyles.errorBanner}>
                  <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                  <Text style={onboardingStyles.errorText}>{errorMsg}</Text>
                </View>
              )}
            </View>
          </ScrollView>

          <View style={onboardingStyles.bottomActions}>
            <TouchableOpacity
              style={[onboardingStyles.primaryCta, submitting && onboardingStyles.primaryCtaDisabled]}
              activeOpacity={0.88}
              disabled={submitting}
              onPress={handleFinishWithAccount}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text style={onboardingStyles.primaryCtaText}>
                  {wantsAccount ? 'Crear cuenta y empezar' : 'Comenzar mi plan'}
                </Text>
              )}
            </TouchableOpacity>

            {wantsAccount && !submitting && (
              <TouchableOpacity
                style={onboardingStyles.skipLinkBtn}
                onPress={handleQuickStartWithoutAccount}
              >
                <Text style={onboardingStyles.skipLinkText}>Continuar sin cuenta por ahora</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }

  const progressPct = ((stepIdx + 1) / (QUIZ_STEPS.length + 1)) * 100;

  return (
    <View style={onboardingStyles.root}>
      <View
        style={[
          onboardingStyles.safeWrap,
          { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom + 22, 26) },
        ]}
      >
        <View style={onboardingStyles.headerBar}>
          <TouchableOpacity
            style={onboardingStyles.backBtn}
            activeOpacity={0.8}
            onPress={() => {
              triggerFeedback();
              if (stepIdx === 0) setMode('welcome');
              else setStepIdx((i) => i - 1);
            }}
            accessibilityLabel="Atrás"
          >
            <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={onboardingStyles.progressTrack}>
            <View style={[onboardingStyles.progressFill, { width: `${progressPct}%` }]}>
              <View style={onboardingStyles.progressShine} />
            </View>
          </View>
        </View>

        <View style={onboardingStyles.mascotDialogRow}>
          <Animated.Image
            source={PET_POSES[currentQuizStep.pose]}
            style={[onboardingStyles.quizMascot, { transform: [{ scale: mascotPop }] }]}
            resizeMode="contain"
          />
          <Animated.View style={[onboardingStyles.speechCard, { opacity: speechFade }]}>
            <Text style={onboardingStyles.speechText}>{currentQuizStep.speech}</Text>
          </Animated.View>
        </View>

        <View style={onboardingStyles.optionsList}>
          {currentQuizStep.options.map((opt, idx) => (
            <AnimatedQuizOption
              key={`${currentQuizStep.key}-${opt.id}`}
              option={opt}
              selected={selectedOption === opt.id}
              index={idx}
              stepKey={currentQuizStep.key}
              onSelect={() => handleSelectOption(opt.id)}
            />
          ))}
        </View>

        <View style={onboardingStyles.bottomActions}>
          <TouchableOpacity
            style={[
              onboardingStyles.primaryCta,
              !selectedOption && onboardingStyles.primaryCtaDisabled,
            ]}
            activeOpacity={selectedOption ? 0.88 : 1}
            disabled={!selectedOption}
            onPress={handleNextQuizStep}
          >
            <Text
              style={[
                onboardingStyles.primaryCtaText,
                !selectedOption && onboardingStyles.primaryCtaTextDisabled,
              ]}
            >
              Continuar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
