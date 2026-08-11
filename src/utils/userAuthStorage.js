// User Account Authentication & Per-User Data Sandboxing Storage Utility

const USERS_LIST_KEY = 'schedule_users_list_v1';
const ACTIVE_USER_KEY = 'schedule_active_user_v1';

export function getUsersList() {
  try {
    const data = localStorage.getItem(USERS_LIST_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

export function getActiveUser() {
  try {
    return localStorage.getItem(ACTIVE_USER_KEY) || 'Devisri';
  } catch (e) {
    return 'Devisri';
  }
}

export function setActiveUser(username) {
  try {
    localStorage.setItem(ACTIVE_USER_KEY, username);
  } catch (e) {
    console.error(e);
  }
}

export function registerUser(username, password) {
  const cleanName = username.trim();
  if (!cleanName) return { success: false, message: 'Username cannot be empty' };

  const users = getUsersList();
  const exists = users.some((u) => u.username.toLowerCase() === cleanName.toLowerCase());

  if (exists) {
    return { success: false, message: 'Account username already exists. Please login.' };
  }

  const newUser = {
    username: cleanName,
    password: password || '1234',
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  localStorage.setItem(USERS_LIST_KEY, JSON.stringify(users));
  setActiveUser(cleanName);
  return { success: true, user: newUser };
}

export function loginUser(username, password) {
  const cleanName = username.trim();
  const users = getUsersList();
  const found = users.find(
    (u) => u.username.toLowerCase() === cleanName.toLowerCase()
  );

  if (!found) {
    // Auto-create user if not existing
    return registerUser(cleanName, password);
  }

  setActiveUser(found.username);
  return { success: true, user: found };
}

// User Scoped Data Storage
export function loadScopedUserData(username) {
  const key = `schedule_user_data_${username.toLowerCase()}`;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
}

export function saveScopedUserData(username, stateObj) {
  const key = `schedule_user_data_${username.toLowerCase()}`;
  try {
    localStorage.setItem(key, JSON.stringify(stateObj));
  } catch (e) {
    console.error(e);
  }
}

export function loadScopedUserHistory(username) {
  const key = `schedule_user_history_${username.toLowerCase()}`;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
}

export function saveScopedUserHistory(username, dateStr, daySummaryObj) {
  const key = `schedule_user_history_${username.toLowerCase()}`;
  try {
    const current = loadScopedUserHistory(username);
    current[dateStr] = {
      ...(current[dateStr] || {}),
      ...daySummaryObj,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(key, JSON.stringify(current));
  } catch (e) {
    console.error(e);
  }
}
