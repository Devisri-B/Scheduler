const STORAGE_KEY = 'focus_schedule_app_data_v1';

export const initialFloorItems = [
  {
    id: 'floor-1',
    title: 'Read Material A, sections 1–3 only',
    subtitle: '~2 pomodoros · bias-variance, the analogy, the decomposition. Stop at section 4.',
    completed: false
  },
  {
    id: 'floor-2',
    title: 'Solve 2 LeetCode easies with a timer',
    subtitle: '~1 pomodoro · Contains Duplicate, Valid Anagram. Talk out loud.',
    completed: false
  },
  {
    id: 'floor-3',
    title: 'Say one interview answer out loud, recorded',
    subtitle: '10 min · the Financial Forecasting validation defense, Material A section 7.',
    completed: false
  }
];

export const initialScheduleBlocks = [
  {
    id: 'sched-1',
    time: '8:00 – 8:30',
    title: 'Warm-up drill',
    subtitle: 'Spaced repetition from the Miss Log — say answers aloud',
    startMinutes: 8 * 60,
    endMinutes: 8 * 60 + 30
  },
  {
    id: 'sched-2',
    time: '8:30 – 12:30',
    title: 'Material A — concept',
    subtitle: 'Your prepared PDF + the external resources it links. 4 hours, ~8 pomodoros',
    startMinutes: 8 * 60 + 30,
    endMinutes: 12 * 60 + 30
  },
  {
    id: 'sched-3',
    time: '12:30 – 13:30',
    title: 'Lunch',
    subtitle: 'Away from the laptop',
    startMinutes: 12 * 60 + 30,
    endMinutes: 13 * 60 + 30
  },
  {
    id: 'sched-4',
    time: '13:30 – 18:00',
    title: 'Material B — technical + coding',
    subtitle: 'Your prepared PDF, the tooling drill, and the timed LeetCode set. ~9 pomodoros',
    startMinutes: 13 * 60 + 30,
    endMinutes: 18 * 60
  },
  {
    id: 'sched-5',
    time: '18:00 – 20:00',
    title: 'Break',
    subtitle: 'Genuinely off. This is scheduled, not stolen',
    startMinutes: 18 * 60,
    endMinutes: 20 * 60
  },
  {
    id: 'sched-6',
    time: '20:00 – 21:00',
    title: 'Applications + outreach',
    subtitle: '10 tailored applications, 5 LinkedIn InMails to ML engineers',
    startMinutes: 20 * 60,
    endMinutes: 21 * 60
  }
];

export function loadAppData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load app data', e);
    return null;
  }
}

export function saveAppData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save app data', e);
  }
}
