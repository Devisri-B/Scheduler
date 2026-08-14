export const initialFloorItems = [];
export const initialScheduleBlocks = [];

export function loadAppData(username = 'Guest') {
  try {
    const userKey = (username || 'Guest').toLowerCase();
    const key = `schedule_user_data_${userKey}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load app data', e);
    return null;
  }
}

export function saveAppData(data, username = 'Guest') {
  try {
    const userKey = (username || 'Guest').toLowerCase();
    const key = `schedule_user_data_${userKey}`;
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save app data', e);
  }
}
