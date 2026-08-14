const HISTORY_KEY = 'focus_history_records_v1';

export function getLocalDateString(d = new Date()) {
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function loadHistoryData(username = 'Guest') {
  try {
    const userKey = (username || 'Guest').toLowerCase();
    const key = `focus_history_records_${userKey}`;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    console.error('Failed to load history data', e);
    return {};
  }
}

export function saveDayHistory(dateStr, dayData, username = 'Guest') {
  try {
    const userKey = (username || 'Guest').toLowerCase();
    const key = `focus_history_records_${userKey}`;
    const history = loadHistoryData(username);
    history[dateStr] = {
      date: dateStr,
      minFocused: dayData.minFocused || 0,
      pomodorosCompleted: dayData.pomodorosCompleted || 0,
      minDrifted: dayData.minDrifted || 0,
      driftsLogged: dayData.driftsLogged || 0,
      floorCompletedCount: dayData.floorItems ? dayData.floorItems.filter(i => i.completed).length : 0,
      floorTotalCount: dayData.floorItems ? dayData.floorItems.length : 3,
      isFloorSuccess: dayData.floorItems ? dayData.floorItems.every(i => i.completed) : false,
      logs: dayData.logs || []
    };
    localStorage.setItem(key, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save day history', e);
  }
}

export function calculateStreak(historyData = {}) {
  const safeHistory = historyData || {};
  const dates = Object.keys(safeHistory).sort().reverse();
  if (dates.length === 0) return { currentStreak: 0, maxStreak: 0 };

  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;

  const todayStr = getLocalDateString();

  // Calculate streaks
  for (let i = 0; i < dates.length; i++) {
    const day = safeHistory[dates[i]];
    if (day && (day.pomodorosCompleted > 0 || day.floorCompletedCount > 0)) {
      tempStreak++;
      if (tempStreak > maxStreak) maxStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }

  // Current consecutive streak ending today or yesterday
  let checkDate = new Date();
  while (true) {
    const dateStr = getLocalDateString(checkDate);
    const day = safeHistory[dateStr];
    if (day && (day.pomodorosCompleted > 0 || day.floorCompletedCount > 0)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      // Allow today to be uncompleted yet if checking past days
      if (dateStr === todayStr && currentStreak === 0) {
        checkDate.setDate(checkDate.getDate() - 1);
        continue;
      }
      break;
    }
  }

  return { currentStreak, maxStreak: Math.max(currentStreak, maxStreak) };
}

export function calculateMonthlyStats(historyData = {}, year, month) {
  // month is 0-indexed (0 = Jan, 11 = Dec)
  let totalMinFocused = 0;
  let totalPomodoros = 0;
  let totalMinDrifted = 0;
  let totalDrifts = 0;
  let daysActive = 0;
  let floorSuccessDays = 0;

  const safeHistory = historyData || {};

  Object.entries(safeHistory).forEach(([dateStr, day]) => {
    // Parse YYYY-MM-DD in local time
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const dYear = parseInt(parts[0], 10);
      const dMonth = parseInt(parts[1], 10) - 1;
      if (dYear === year && dMonth === month) {
        totalMinFocused += day.minFocused || 0;
        totalPomodoros += day.pomodorosCompleted || 0;
        totalMinDrifted += day.minDrifted || 0;
        totalDrifts += day.driftsLogged || 0;
        if (day.pomodorosCompleted > 0 || day.minFocused > 0) daysActive++;
        if (day.isFloorSuccess) floorSuccessDays++;
      }
    }
  });

  const totalTime = totalMinFocused + totalMinDrifted;
  const avgEfficiency = totalTime > 0 ? Math.round((totalMinFocused / totalTime) * 100) : 100;

  return {
    totalMinFocused,
    totalPomodoros,
    totalMinDrifted,
    totalDrifts,
    daysActive,
    floorSuccessDays,
    avgEfficiency
  };
}
