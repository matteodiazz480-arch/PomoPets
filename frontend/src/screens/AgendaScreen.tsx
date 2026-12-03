import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { playSound } from '../audio/sounds';
import TaskList from '../components/TaskList';
import { useGame, type AgendaCategory } from '../context/GameContext';
import { agendaScreenStyles, colors } from '../style';

const WEEKDAYS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const CATEGORIES: { id: AgendaCategory; label: string; color: string }[] = [
  { id: 'study', label: 'Estudio', color: colors.secondaryDark },
  { id: 'exam', label: 'Examen', color: '#EF4444' },
  { id: 'deadline', label: 'Entrega', color: colors.primaryDark },
  { id: 'other', label: 'Otro', color: '#8B5CF6' },
];

function toDateKey(year: number, monthZero: number, day: number): string {
  const m = String(monthZero + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function getTodayDateKey(): string {
  const now = new Date();
  return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatDateLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  return `${d} de ${MONTHS[(m || 1) - 1]} de ${y}`;
}

export default function AgendaScreen() {
  const insets = useSafeAreaInsets();
  const desktop = useWindowDimensions().width >= 900;
  const {
    state,
    addTask,
    toggleTask,
    deleteTask,
    addAgendaEvent,
    toggleAgendaEvent,
    deleteAgendaEvent,
  } = useGame();

  const todayKey = getTodayDateKey();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [category, setCategory] = useState<AgendaCategory>('study');

  const eventsByDate = useMemo(() => {
    const map: Record<string, typeof state.agendaEvents> = {};
    for (const ev of state.agendaEvents ?? []) {
      if (!map[ev.dateKey]) map[ev.dateKey] = [];
      map[ev.dateKey].push(ev);
    }
    return map;
  }, [state.agendaEvents]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const cells: {
      key: string;
      day: number;
      inMonth: boolean;
      dateKey: string;
    }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      const dk = toDateKey(py, pm, d);
      cells.push({ key: `prev_${dk}`, day: d, inMonth: false, dateKey: dk });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dk = toDateKey(viewYear, viewMonth, d);
      cells.push({ key: dk, day: d, inMonth: true, dateKey: dk });
    }

    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      const dk = toDateKey(ny, nm, nextDay);
      cells.push({ key: `next_${dk}`, day: nextDay, inMonth: false, dateKey: dk });
      nextDay += 1;
    }

    return cells;
  }, [viewYear, viewMonth]);

  const selectedEvents = eventsByDate[selectedDate] ?? [];

  const handlePrevMonth = () => {
    playSound('tap');
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    playSound('tap');
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const t = new Date();
    playSound('tap');
    setViewYear(t.getFullYear());
    setViewMonth(t.getMonth());
    setSelectedDate(toDateKey(t.getFullYear(), t.getMonth(), t.getDate()));
  };

  const handleAddEvent = () => {
    const trimmed = eventTitle.trim();
    if (!trimmed) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } catch {}
    playSound('success');
    addAgendaEvent({
      dateKey: selectedDate,
      title: trimmed,
      time: eventTime.trim(),
      category,
    });
    setEventTitle('');
    setEventTime('');
  };

  const calendarBlock = (
    <View style={agendaScreenStyles.calendarCard}>
      <View style={agendaScreenStyles.monthHeader}>
        <TouchableOpacity style={agendaScreenStyles.monthNavBtn} onPress={handlePrevMonth} activeOpacity={0.8}>
          <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={agendaScreenStyles.monthTitleWrap}>
          <Text style={agendaScreenStyles.monthTitle}>
            {MONTHS[viewMonth]} {viewYear}
          </Text>
          <TouchableOpacity style={agendaScreenStyles.todayBtn} onPress={handleJumpToday} activeOpacity={0.8}>
            <Text style={agendaScreenStyles.todayBtnText}>Hoy</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={agendaScreenStyles.monthNavBtn} onPress={handleNextMonth} activeOpacity={0.8}>
          <Ionicons name="chevron-forward" size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={agendaScreenStyles.weekdaysRow}>
        {WEEKDAYS.map((wd) => (
          <Text key={wd} style={agendaScreenStyles.weekdayLabel}>
            {wd}
          </Text>
        ))}
      </View>

      <View style={agendaScreenStyles.daysGrid}>
        {calendarCells.map((cell) => {
          const isSelected = cell.dateKey === selectedDate;
          const isToday = cell.dateKey === todayKey;
          const dayEvents = eventsByDate[cell.dateKey] ?? [];
          return (
            <TouchableOpacity
              key={cell.key}
              style={agendaScreenStyles.dayCell}
              activeOpacity={0.8}
              onPress={() => {
                playSound('tap');
                setSelectedDate(cell.dateKey);
              }}
            >
              <View
                style={[
                  agendaScreenStyles.dayInner,
                  isToday && !isSelected && agendaScreenStyles.dayInnerToday,
                  isSelected && agendaScreenStyles.dayInnerSelected,
                ]}
              >
                <Text
                  style={[
                    agendaScreenStyles.dayText,
                    !cell.inMonth && agendaScreenStyles.dayTextMuted,
                    isSelected && agendaScreenStyles.dayTextSelected,
                  ]}
                >
                  {cell.day}
                </Text>
                <View style={agendaScreenStyles.dotsRow}>
                  {dayEvents.slice(0, 3).map((ev) => {
                    const cat = CATEGORIES.find((c) => c.id === ev.category);
                    return (
                      <View
                        key={ev.id}
                        style={[
                          agendaScreenStyles.eventDot,
                          { backgroundColor: isSelected ? colors.white : cat?.color ?? colors.primaryDark },
                        ]}
                      />
                    );
                  })}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const eventsBlock = (
    <View style={agendaScreenStyles.eventsCard}>
      <View style={agendaScreenStyles.eventsHeader}>
        <Text style={agendaScreenStyles.eventsTitle}>{formatDateLabel(selectedDate)}</Text>
        <View style={agendaScreenStyles.countPill}>
          <Text style={agendaScreenStyles.countText}>{selectedEvents.length}</Text>
        </View>
      </View>

      <View style={agendaScreenStyles.categoryRow}>
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              style={[agendaScreenStyles.categoryChip, active && agendaScreenStyles.categoryChipActive]}
              activeOpacity={0.85}
              onPress={() => {
                playSound('tap');
                setCategory(cat.id);
              }}
            >
              <View style={[agendaScreenStyles.categoryDot, { backgroundColor: cat.color }]} />
              <Text style={[agendaScreenStyles.categoryLabel, active && agendaScreenStyles.categoryLabelActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={agendaScreenStyles.formRow}>
        <TextInput
          style={agendaScreenStyles.titleInput}
          value={eventTitle}
          onChangeText={setEventTitle}
          placeholder="Nuevo evento (ej: Parcial Física)"
          placeholderTextColor={colors.textSecondary}
          maxLength={60}
          returnKeyType="done"
          onSubmitEditing={handleAddEvent}
        />
        <TextInput
          style={agendaScreenStyles.timeInput}
          value={eventTime}
          onChangeText={setEventTime}
          placeholder="16:00"
          placeholderTextColor={colors.textSecondary}
          maxLength={10}
        />
        <TouchableOpacity
          style={[agendaScreenStyles.addBtn, !eventTitle.trim() && agendaScreenStyles.addBtnDisabled]}
          disabled={!eventTitle.trim()}
          activeOpacity={0.85}
          onPress={handleAddEvent}
          accessibilityLabel="Agregar evento"
        >
          <Ionicons name="add" size={20} color={colors.white} />
        </TouchableOpacity>
      </View>

      {selectedEvents.length === 0 ? (
        <Text style={agendaScreenStyles.emptyEvents}>
          Sin eventos para este día. Elige una categoría y agrega uno arriba.
        </Text>
      ) : (
        <View style={agendaScreenStyles.eventList}>
          {selectedEvents.map((ev) => {
            const cat = CATEGORIES.find((c) => c.id === ev.category) ?? CATEGORIES[0];
            return (
              <View key={ev.id} style={agendaScreenStyles.eventRow}>
                <TouchableOpacity
                  style={agendaScreenStyles.eventCheckBtn}
                  activeOpacity={0.75}
                  onPress={() => {
                    playSound('tap');
                    toggleAgendaEvent(ev.id);
                  }}
                >
                  <View
                    style={[
                      agendaScreenStyles.eventCircle,
                      { borderColor: cat.color },
                      ev.done && { backgroundColor: cat.color },
                    ]}
                  >
                    {ev.done && <Ionicons name="checkmark" size={13} color={colors.white} />}
                  </View>
                  <View style={agendaScreenStyles.eventTextWrap}>
                    <Text
                      style={[agendaScreenStyles.eventTitle, ev.done && agendaScreenStyles.eventTitleDone]}
                      numberOfLines={2}
                    >
                      {ev.title}
                    </Text>
                    <View style={agendaScreenStyles.eventMetaRow}>
                      <Text style={[agendaScreenStyles.eventBadgeText, { color: cat.color }]}>{cat.label}</Text>
                      {ev.time ? <Text style={agendaScreenStyles.eventTimeText}>· {ev.time}</Text> : null}
                    </View>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={agendaScreenStyles.deleteBtn}
                  onPress={() => {
                    playSound('tap');
                    deleteAgendaEvent(ev.id);
                  }}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );

  return (
    <View style={agendaScreenStyles.root}>
      <ScrollView
        contentContainerStyle={[
          agendaScreenStyles.scroll,
          desktop && agendaScreenStyles.desktopScroll,
          { paddingTop: insets.top + 20, paddingBottom: desktop ? 40 : insets.bottom + 110 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[agendaScreenStyles.title, desktop && agendaScreenStyles.desktopTitle]}>Agenda</Text>
        <Text style={agendaScreenStyles.subtitle}>Organiza tus eventos en el calendario y tus tareas de hoy</Text>

        {desktop ? (
          <View style={agendaScreenStyles.desktopGrid}>
            <View style={agendaScreenStyles.calendarColumn}>{calendarBlock}</View>
            <View style={agendaScreenStyles.detailsColumn}>
              {eventsBlock}
              <TaskList
                tasks={state.tasks}
                onAdd={addTask}
                onToggle={toggleTask}
                onDelete={deleteTask}
                desktop
              />
            </View>
          </View>
        ) : (
          <>
            {calendarBlock}
            {eventsBlock}
            <TaskList
              tasks={state.tasks}
              onAdd={addTask}
              onToggle={toggleTask}
              onDelete={deleteTask}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}
