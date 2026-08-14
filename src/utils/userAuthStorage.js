// User Account Authentication & Per-User Data Sandboxing Storage Utility
import { supabase, isSupabaseConfigured } from './supabaseClient';

const USERS_LIST_KEY = 'schedule_users_list_v1';
const ACTIVE_USER_KEY = 'schedule_active_user_v1';
const ACTIVE_USER_EMAIL_KEY = 'schedule_active_user_email_v1';

// One-time legacy data migration from global keys to 'devisri' so Guest never inherits old data
function migrateLegacyGlobalData() {
  try {
    const legacyApp = localStorage.getItem('focus_schedule_app_data_v1');
    if (legacyApp && !localStorage.getItem('schedule_user_data_devisri')) {
      localStorage.setItem('schedule_user_data_devisri', legacyApp);
    }
    // Remove the legacy global key so Guest never picks it up
    localStorage.removeItem('focus_schedule_app_data_v1');

    const legacyHistory = localStorage.getItem('focus_history_records_v1');
    if (legacyHistory && !localStorage.getItem('focus_history_records_devisri')) {
      localStorage.setItem('focus_history_records_devisri', legacyHistory);
      localStorage.setItem('schedule_user_history_devisri', legacyHistory);
    }
    localStorage.removeItem('focus_history_records_v1');
  } catch (e) {
    console.error('Migration error', e);
  }
}
migrateLegacyGlobalData();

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
    return localStorage.getItem(ACTIVE_USER_KEY) || 'Guest';
  } catch (e) {
    return 'Guest';
  }
}

export function setActiveUser(username, email = '') {
  try {
    localStorage.setItem(ACTIVE_USER_KEY, username || 'Guest');
    if (email) {
      localStorage.setItem(ACTIVE_USER_EMAIL_KEY, email);
    } else if (username === 'Guest') {
      localStorage.removeItem(ACTIVE_USER_EMAIL_KEY);
    }
  } catch (e) {
    console.error(e);
  }
}

export async function getCurrentSupabaseUser() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase.auth.getUser();
      return data?.user || null;
    } catch (e) {
      return null;
    }
  }
  return null;
}

/**
 * Register user via Supabase Auth (or local storage fallback)
 */
export async function registerUser(profileName, emailInput, password) {
  const email = emailInput.trim();
  if (!email || !email.includes('@')) {
    return { success: false, message: 'A valid email address is required for account creation' };
  }

  const username = profileName.trim() || email.split('@')[0];

  // Supabase Auth Integration
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username
          }
        }
      });

      if (error) {
        if (error.message.includes('email rate limit exceeded') || error.message.includes('rate limit')) {
          return {
            success: false,
            message: 'Email rate limit reached by Supabase. To create multiple accounts instantly without email limits, go to Supabase Dashboard -> Authentication -> Providers -> Email and turn OFF "Confirm email".'
          };
        }
        if (error.message.includes('Database error saving new user')) {
          return {
            success: false,
            message: 'Database trigger error: Please open your Supabase SQL Editor and re-run the updated supabase_schema.sql script.'
          };
        }
        return { success: false, message: error.message };
      }

      if (data?.user) {
        setActiveUser(username, email);
        if (data.session) {
          return {
            success: true,
            user: { username, email, id: data.user.id },
            message: 'Account created and logged in!'
          };
        } else {
          return {
            success: true,
            user: { username, email, id: data.user.id },
            message: 'Account created! If login requires email confirmation, check your inbox OR disable "Confirm Email" in your Supabase Auth dashboard.'
          };
        }
      }
    } catch (e) {
      console.error('Supabase registration error', e);
      return { success: false, message: e.message || 'Registration failed' };
    }
  }

  // Local Storage Fallback
  const users = getUsersList();
  const exists = users.some((u) => u.email?.toLowerCase() === email.toLowerCase());

  if (exists) {
    return { success: false, message: 'An account with this email already exists. Please sign in.' };
  }

  const newUser = {
    username,
    email,
    password,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  localStorage.setItem(USERS_LIST_KEY, JSON.stringify(users));
  setActiveUser(username, email);
  return { success: true, user: newUser };
}

/**
 * Login user via Supabase Auth (or local storage fallback)
 */
export async function loginUser(emailInput, password) {
  const email = emailInput.trim();
  if (!email || !email.includes('@')) {
    return { success: false, message: 'Please enter a valid email address' };
  }

  const defaultUsername = email.split('@')[0];

  // Supabase Auth Integration
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        if (error.message.includes('Email not confirmed')) {
          return {
            success: false,
            message: 'Email not confirmed. Please check your inbox, OR in your Supabase Dashboard go to Authentication -> Providers -> Email and turn OFF "Confirm email" to login instantly.'
          };
        }
        return { success: false, message: error.message };
      }

      if (data?.user) {
        const profileUsername = data.user.user_metadata?.username || defaultUsername;
        setActiveUser(profileUsername, data.user.email);
        return {
          success: true,
          user: { username: profileUsername, email: data.user.email, id: data.user.id }
        };
      }
    } catch (e) {
      console.error('Supabase login error', e);
      return { success: false, message: e.message || 'Login failed' };
    }
  }

  // Local Storage Fallback
  const users = getUsersList();
  const found = users.find(
    (u) => u.email?.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === defaultUsername.toLowerCase()
  );

  if (!found) {
    return registerUser(defaultUsername, emailInput, password);
  }

  setActiveUser(found.username, found.email || '');
  return { success: true, user: found };
}

/**
 * Send Password Reset Email
 */
export async function resetUserPassword(emailInput) {
  const email = emailInput.trim();
  if (!email || !email.includes('@')) {
    return { success: false, message: 'Please enter a valid email address' };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const redirectUrl = 'https://peppy-eclair-044028.netlify.app';
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl
      });

      if (error) {
        return { success: false, message: error.message };
      }

      return {
        success: true,
        message: 'Password reset link sent! Please check your email inbox to reset your password.'
      };
    } catch (e) {
      return { success: false, message: e.message || 'Failed to send password reset email' };
    }
  }

  return {
    success: true,
    message: 'If an account exists with this email, a password reset link has been processed.'
  };
}

/**
 * Update user password after recovery
 */
export async function updateUserPassword(newPassword) {
  if (!newPassword || newPassword.length < 6) {
    return { success: false, message: 'Password must be at least 6 characters long' };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        return { success: false, message: error.message };
      }

      if (data?.user) {
        const username = data.user.user_metadata?.username || data.user.email?.split('@')[0] || 'User';
        setActiveUser(username, data.user.email);
        return {
          success: true,
          user: { username, email: data.user.email, id: data.user.id },
          message: 'Password updated successfully! You are now signed in.'
        };
      }
    } catch (e) {
      return { success: false, message: e.message || 'Failed to update password' };
    }
  }

  return { success: false, message: 'Authentication service is not configured' };
}

/**
 * Sign out from Supabase Auth & Clear active user
 */
export async function logoutUser() {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error('Supabase sign out error', e);
    }
  }
  localStorage.removeItem(ACTIVE_USER_KEY);
  localStorage.removeItem(ACTIVE_USER_EMAIL_KEY);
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
