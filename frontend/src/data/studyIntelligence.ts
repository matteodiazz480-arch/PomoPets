import type { PetPoseKey } from './petPoses';

export type StudyGoalId = 'exams' | 'deepwork' | 'languages' | 'habit';
export type AttentionSpanId = 'short' | 'medium' | 'long';
export type StudyObstacleId = 'phone' | 'procrastination' | 'fatigue' | 'chaos';
export type ChronotypeId = 'morning' | 'afternoon' | 'night';
export type DailyCommitmentId = 'light' | 'steady' | 'intense';

export type QuizAnswers = {
  goal: StudyGoalId;
  attentionSpan: AttentionSpanId;
  obstacle: StudyObstacleId;
  chronotype: ChronotypeId;
  dailyCommitment: DailyCommitmentId;
};

export type StudyPlan = {
  pomodoroMinutes: number;
  breakMinutes: number;
  dailyGoalMinutes: number;
  dailySessionsTarget: number;
  profileTitle: string;
  strategyTip: string;
  chronotypeLabel: string;
  starterTasks: string[];
  createdAt: number;
};

export type QuizOption<T extends string> = {
  id: T;
  title: string;
  subtitle: string;
  icon: string;
};

export type QuizStepConfig = {
  key: keyof QuizAnswers;
  pose: PetPoseKey;
  speech: string;
  options: QuizOption<any>[];
};

export const QUIZ_STEPS: QuizStepConfig[] = [
  {
    key: 'goal',
    pose: 'curious',
    speech: '¡Hola! Soy Cornolín. ¿Cuál es tu meta principal al estudiar?',
    options: [
      {
        id: 'exams',
        title: 'Aprobar exámenes y materias',
        subtitle: 'Universidad, escuela o certificaciones',
        icon: 'school-outline',
      },
      {
        id: 'deepwork',
        title: 'Programar o avanzar proyectos',
        subtitle: 'Bloques de concentración profunda',
        icon: 'code-slash-outline',
      },
      {
        id: 'languages',
        title: 'Idiomas o lectura diaria',
        subtitle: 'Aprender con constancia cada día',
        icon: 'book-outline',
      },
      {
        id: 'habit',
        title: 'Crear disciplina desde cero',
        subtitle: 'Superar la postergación paso a paso',
        icon: 'flame-outline',
      },
    ],
  },
  {
    key: 'attentionSpan',
    pose: 'think',
    speech: '¿Cuánto tiempo logras concentrarte hoy antes de distraerte?',
    options: [
      {
        id: 'short',
        title: 'Menos de 15 minutos',
        subtitle: 'Me distraigo rápido o me cuesta arrancar',
        icon: 'flash-outline',
      },
      {
        id: 'medium',
        title: 'Entre 20 y 30 minutos',
        subtitle: 'Buen ritmo si tengo pausas a tiempo',
        icon: 'timer-outline',
      },
      {
        id: 'long',
        title: 'Más de 40 minutos',
        subtitle: 'Cuando entro en foco prefiero sesiones largas',
        icon: 'infinite-outline',
      },
    ],
  },
  {
    key: 'obstacle',
    pose: 'focus',
    speech: '¡Vamos a vencerlo juntos! ¿Qué suele frenar tus sesiones?',
    options: [
      {
        id: 'phone',
        title: 'El celular y las redes',
        subtitle: 'Una notificación rompe mi concentración',
        icon: 'phone-portrait-outline',
      },
      {
        id: 'procrastination',
        title: 'Me cuesta mucho empezar',
        subtitle: 'Postergo el primer paso una y otra vez',
        icon: 'hourglass-outline',
      },
      {
        id: 'fatigue',
        title: 'Cansancio mental rápido',
        subtitle: 'Empiezo motivado pero me agoto pronto',
        icon: 'battery-half-outline',
      },
      {
        id: 'chaos',
        title: 'Falta de orden y claridad',
        subtitle: 'Tengo mil pendientes y no sé cuál elegir',
        icon: 'list-outline',
      },
    ],
  },
  {
    key: 'chronotype',
    pose: 'march',
    speech: '¿En qué momento del día sientes tu mente más despejada?',
    options: [
      {
        id: 'morning',
        title: 'Por la mañana',
        subtitle: 'Energía fresca al empezar el día',
        icon: 'sunny-outline',
      },
      {
        id: 'afternoon',
        title: 'Por la tarde',
        subtitle: 'Tomo mejor ritmo después del mediodía',
        icon: 'partly-sunny-outline',
      },
      {
        id: 'night',
        title: 'Por la noche',
        subtitle: 'Máximo foco cuando todo está en silencio',
        icon: 'moon-outline',
      },
    ],
  },
  {
    key: 'dailyCommitment',
    pose: 'cheer',
    speech: '¡Último paso! Elige una meta diaria realista para empezar:',
    options: [
      {
        id: 'light',
        title: '30 min al día · Ligero',
        subtitle: 'Ideal para forjar el hábito sin presión',
        icon: 'leaf-outline',
      },
      {
        id: 'steady',
        title: '60 min al día · Constante',
        subtitle: 'El equilibrio ideal para avanzar firme',
        icon: 'ribbon-outline',
      },
      {
        id: 'intense',
        title: '90+ min al día · Intensivo',
        subtitle: 'Entrenamiento enfocado de alto rendimiento',
        icon: 'rocket-outline',
      },
    ],
  },
];

export function buildIntelligentStudyPlan(answers: QuizAnswers): StudyPlan {
  let focusScore = 25;

  if (answers.attentionSpan === 'short') focusScore = 15;
  else if (answers.attentionSpan === 'medium') focusScore = 25;
  else focusScore = 40;

  if (answers.obstacle === 'procrastination') focusScore -= 5;
  if (answers.obstacle === 'fatigue') focusScore -= 5;
  if (answers.goal === 'deepwork' && answers.attentionSpan !== 'short') focusScore += 5;
  if (answers.dailyCommitment === 'intense' && answers.attentionSpan === 'long') focusScore += 5;

  const allowedDurations = [15, 20, 25, 35, 45];
  let pomodoroMinutes = allowedDurations[0];
  let minDiff = Math.abs(focusScore - pomodoroMinutes);
  for (const candidate of allowedDurations) {
    const diff = Math.abs(focusScore - candidate);
    if (diff < minDiff) {
      minDiff = diff;
      pomodoroMinutes = candidate;
    }
  }

  let breakMinutes = 5;
  if (pomodoroMinutes <= 15) breakMinutes = 4;
  else if (pomodoroMinutes <= 25) breakMinutes = answers.obstacle === 'fatigue' ? 6 : 5;
  else if (pomodoroMinutes <= 35) breakMinutes = 7;
  else breakMinutes = 9;

  const targetRaw =
    answers.dailyCommitment === 'light' ? 30 : answers.dailyCommitment === 'steady' ? 60 : 95;
  const dailySessionsTarget = Math.max(1, Math.round(targetRaw / pomodoroMinutes));
  const dailyGoalMinutes = dailySessionsTarget * pomodoroMinutes;

  const chronotypeMap: Record<ChronotypeId, string> = {
    morning: 'Mañanas de alta energía',
    afternoon: 'Tardes de ritmo constante',
    night: 'Noches de foco silencioso',
  };

  const profileMap: Record<StudyGoalId, string> = {
    exams: 'Estrategia Anti-Exámenes',
    deepwork: 'Modo Flujo Profundo',
    languages: 'Constancia Diaria',
    habit: 'Impulso Anti-Procrastinación',
  };

  const tipByObstacle: Record<StudyObstacleId, string> = {
    phone: `Bloques cortos de ${pomodoroMinutes} min con el celular fuera de alcance visual duplican tu retención.`,
    procrastination: `Empezar solo ${pomodoroMinutes} min elimina la fricción mental: tu única misión es pulsar Iniciar.`,
    fatigue: `Combinamos ${pomodoroMinutes} min de foco con ${breakMinutes} min de pausa real para cuidar tu energía.`,
    chaos: `Antes de cada bloque de ${pomodoroMinutes} min elegirás una sola micro-tarea clara de tu lista.`,
  };

  const starterByObstacle: Record<StudyObstacleId, string[]> = {
    phone: ['Dejar el celular en silencio lejos de la mesa', `Completar mi primer bloque de ${pomodoroMinutes} min`],
    procrastination: ['Abrir el material y estudiar solo el primer punto', `Terminar 1 sesión corta de ${pomodoroMinutes} min`],
    fatigue: ['Tener agua lista antes de empezar', `Hacer ${pomodoroMinutes} min de foco y estirar en la pausa`],
    chaos: ['Escribir el tema más importante de hoy', `Avanzar ${pomodoroMinutes} min en una única tarea`],
  };

  return {
    pomodoroMinutes,
    breakMinutes,
    dailyGoalMinutes,
    dailySessionsTarget,
    profileTitle: profileMap[answers.goal],
    strategyTip: tipByObstacle[answers.obstacle],
    chronotypeLabel: chronotypeMap[answers.chronotype],
    starterTasks: starterByObstacle[answers.obstacle],
    createdAt: Date.now(),
  };
}

export function getDurationChoices(recommendedMinutes?: number): number[] {
  const base = [15, 25, 45];
  if (recommendedMinutes && !base.includes(recommendedMinutes)) {
    return [...base, recommendedMinutes].sort((a, b) => a - b);
  }
  return base;
}
