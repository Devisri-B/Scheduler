// Real-Time Supabase Cloud Sync & Data Persistence Utility
import { supabase, isSupabaseConfigured } from './supabaseClient';
import { saveAppData, loadAppData } from './storage';

const CLOUD_CACHE_KEY = 'todays_floor_cloud_sync_v1';

/**
 * Save user app state to Supabase (Auth User Metadata + app_state Table + LocalStorage)
 */
export async function syncUserDataToCloud(username, userData, userSession = null) {
  if (!username || username === 'Guest') return false;

  const dataWithTime = {
    ...userData,
    updatedAt: Date.now()
  };

  // 1. Local Storage Persistence
  saveAppData(dataWithTime, username);

  // 2. Supabase Cloud Persistence
  if (isSupabaseConfigured && supabase) {
    try {
      const session = userSession || (await supabase.auth.getSession())?.data?.session;
      const userId = session?.user?.id;
      if (userId) {
        // A. Persist to Supabase DB Table (if table exists)
        supabase
          .from('app_state')
          .upsert({
            user_id: userId,
            state: dataWithTime,
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id' })
          .then(({ error }) => {
            if (error) console.warn('Supabase app_state table sync notice:', error.message);
          })
          .catch(() => {});

        // B. Persist to Supabase Auth User Metadata (zero-SQL fallback)
        supabase.auth.updateUser({
          data: {
            app_state_data: dataWithTime,
            app_state_updated_at: new Date().toISOString()
          }
        }).catch(() => {});

        // C. Broadcast in Realtime to any other open browser windows for this user
        broadcastStateUpdate(userId, dataWithTime);

        return true;
      }
    } catch (e) {
      console.warn('Supabase sync warning:', e);
    }
  }

  return true;
}

/**
 * Fetch cloud user app state from Supabase (DB Table fallback to Auth User Metadata with timestamp arbitration)
 */
export async function fetchCloudUserData(username, userId = null) {
  if (!username || username === 'Guest') return null;

  const localData = loadAppData(username);
  const localTimestamp = localData?.updatedAt || 0;

  if (isSupabaseConfigured && supabase) {
    try {
      let targetUid = userId;
      let sessionUser = null;
      
      const { data: sessionData } = await supabase.auth.getSession();
      sessionUser = sessionData?.session?.user;
      targetUid = targetUid || sessionUser?.id;

      if (targetUid) {
        let cloudState = null;

        // 1. Try fetching from Supabase DB Table
        try {
          const { data, error } = await supabase
            .from('app_state')
            .select('state')
            .eq('user_id', targetUid)
            .maybeSingle();

          if (!error && data?.state && Object.keys(data.state).length > 0) {
            cloudState = data.state;
          }
        } catch (dbErr) {}

        // 2. Fallback to Supabase Auth User Metadata
        if (!cloudState && sessionUser?.user_metadata?.app_state_data) {
          cloudState = sessionUser.user_metadata.app_state_data;
        }

        const cloudTimestamp = cloudState?.updatedAt || 0;

        // If local data exists and is newer or equal to cloud timestamp, local state is the source of truth (including task deletions and new day resets)
        if (localData && localTimestamp >= cloudTimestamp) {
          syncUserDataToCloud(username, localData, sessionData?.session);
          return localData;
        }

        // If cloud data is strictly newer, use cloud data and update local storage
        if (cloudState && cloudTimestamp > localTimestamp) {
          saveAppData(cloudState, username);
          return cloudState;
        }
      }
    } catch (e) {
      console.warn('Supabase fetch user data fallback', e);
    }
  }

  return localData || null;
}

/**
 * Save daily history log record to Supabase
 */
export async function saveDayHistoryCloud(dateStr, dayData, userId = null, fullHistory = null) {
  if (isSupabaseConfigured && supabase) {
    try {
      let targetUid = userId;
      if (!targetUid) {
        const { data } = await supabase.auth.getSession();
        targetUid = data?.session?.user?.id;
      }

      if (targetUid) {
        // A. Persist full history dictionary to Supabase Auth User Metadata
        if (fullHistory) {
          supabase.auth.updateUser({
            data: {
              history_logs_data: fullHistory
            }
          }).catch(() => {});
        }

        // B. Persist individual record to history_logs DB table
        supabase
          .from('history_logs')
          .upsert({
            user_id: targetUid,
            log_date: dateStr,
            data: dayData,
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id,log_date' })
          .then(({ error }) => {
            if (error) console.warn('Supabase history_logs table sync notice:', error.message);
          })
          .catch(() => {});

        // C. Broadcast history update across open browser tabs
        broadcastHistoryUpdate(targetUid);
      }
    } catch (e) {
      console.warn('Failed to sync history to Supabase cloud', e);
    }
  }
}

/**
 * Load all history logs for authenticated user from Supabase (DB table fallback to Auth User Metadata)
 */
export async function loadHistoryDataCloud(userId = null, username = null) {
  if (isSupabaseConfigured && supabase) {
    try {
      let targetUid = userId;
      let sessionUser = null;

      const { data: sessionData } = await supabase.auth.getSession();
      sessionUser = sessionData?.session?.user;
      targetUid = targetUid || sessionUser?.id;

      if (targetUid) {
        // 1. Try loading from Supabase DB Table
        try {
          const { data, error } = await supabase
            .from('history_logs')
            .select('log_date, data')
            .eq('user_id', targetUid);

          if (!error && data && data.length > 0) {
            const historyMap = {};
            data.forEach((row) => {
              historyMap[row.log_date] = {
                date: row.log_date,
                ...row.data
              };
            });

            if (username && username !== 'Guest') {
              try {
                localStorage.setItem(`focus_history_records_${username.toLowerCase()}`, JSON.stringify(historyMap));
              } catch (e) {}
            }

            return historyMap;
          }
        } catch (dbErr) {}

        // 2. Fallback to Supabase Auth User Metadata
        if (sessionUser?.user_metadata?.history_logs_data) {
          const metaHistory = sessionUser.user_metadata.history_logs_data;
          if (username && username !== 'Guest') {
            try {
              localStorage.setItem(`focus_history_records_${username.toLowerCase()}`, JSON.stringify(metaHistory));
            } catch (e) {}
          }
          return metaHistory;
        }
      }
    } catch (e) {
      console.warn('Failed to load history from Supabase', e);
    }
  }
  return null;
}

let activeRealtimeChannel = null;

export function broadcastStateUpdate(userId, newState) {
  if (activeRealtimeChannel && userId) {
    activeRealtimeChannel.send({
      type: 'broadcast',
      event: 'state_updated',
      payload: { state: newState }
    }).catch(() => {});
  }
}

export function broadcastHistoryUpdate(userId) {
  if (activeRealtimeChannel && userId) {
    activeRealtimeChannel.send({
      type: 'broadcast',
      event: 'history_updated',
      payload: {}
    }).catch(() => {});
  }
}

/**
 * Realtime broadcast channel to instantly sync changes across different browsers
 */
export function subscribeToCloudChanges(userId, onAppStateChange, onHistoryChange) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;

  try {
    if (activeRealtimeChannel) {
      supabase.removeChannel(activeRealtimeChannel);
      activeRealtimeChannel = null;
    }

    const channel = supabase.channel(`sync_${userId}`, {
      config: { broadcast: { self: false } }
    });

    channel
      .on('broadcast', { event: 'state_updated' }, (msg) => {
        if (msg?.payload?.state) {
          onAppStateChange && onAppStateChange(msg.payload.state);
        }
      })
      .on('broadcast', { event: 'history_updated' }, () => {
        onHistoryChange && onHistoryChange();
      })
      .subscribe();

    activeRealtimeChannel = channel;
    return channel;
  } catch (e) {
    console.warn('Realtime subscription warning:', e);
    return null;
  }
}
