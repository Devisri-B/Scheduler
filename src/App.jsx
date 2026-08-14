import React, { useState, useEffect, useRef } from 'react';
import NavigationHeader from './components/NavigationHeader';
import ActiveFocusCard from './components/ActiveFocusCard';
import TodayFloorCard from './components/TodayFloorCard';
import HydrationWidget from './components/HydrationWidget';
import StatsOverview from './components/StatsOverview';
import TodayLogCard from './components/TodayLogCard';
import ScheduleCard, { getActiveBlockForTime } from './components/ScheduleCard';

import DriftModal from './components/DriftModal';
import IntentionalBreakModal from './components/IntentionalBreakModal';
import ThoughtVaultModal from './components/ThoughtVaultModal';
import HydrationAlertModal from './components/HydrationAlertModal';
import OvertimeModal from './components/OvertimeModal';
import TaskOvertimeModal from './components/TaskOvertimeModal';
import SchedulePlannerModal from './components/SchedulePlannerModal';
import DailyLogsArchive from './components/DailyLogsArchive';
import MonthlyAnalytics from './components/MonthlyAnalytics';
import AuthModal from './components/AuthModal';
import FocusForestModal from './components/FocusForestModal';
import TransferTasksModal from './components/TransferTasksModal';
import TomorrowFloorCard from './components/TomorrowFloorCard';

import { initialFloorItems, initialScheduleBlocks, loadAppData, saveAppData } from './utils/storage';
import { loadHistoryData, saveDayHistory, calculateStreak, getLocalDateString } from './utils/historyStorage';
import { getActiveUser, setActiveUser } from './utils/userAuthStorage';
import { supabase, isSupabaseConfigured } from './utils/supabaseClient';
import { syncUserDataToCloud, fetchCloudUserData, saveDayHistoryCloud, loadHistoryDataCloud, subscribeToCloudChanges } from './utils/cloudSync';
import { startAmbientSound, stopAmbientSound } from './utils/audio';
import { playTaskCompleteSound, playLevelUpSound, playTaskOvertimeSound, playPomodoroCompleteSound, playBreakCompleteSound, playBreakStartSound, playWaterBubbleSound, playDriftSound, unlockAudioContext } from './utils/soundEngine';
import confetti from 'canvas-confetti';

const BREAK_TIME = 5 * 60; // 5 minutes break
const HYDRATION_INTERVAL_SECS = 45 * 60; // 45 minutes

export default function App() {
  const todayStr = getLocalDateString();
  const [activeUser, setActiveUserState] = useState(() => getActiveUser());
  const [sessionUser, setSessionUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('signin');
  const [authInitialError, setAuthInitialError] = useState('');
  const [isAppReady, setIsAppReady] = useState(false);

  const savedData = loadAppData(activeUser);
  const lastSavedDate = savedData?.lastSavedDate;
  
  // A new day arrives ONLY if there is a previous saved date and it is different from today
  const isNewDay = Boolean(lastSavedDate && lastSavedDate !== todayStr);

  // If it's a new day and there is past saved data, archive yesterday's record automatically into history storage!
  useEffect(() => {
    if (isNewDay && lastSavedDate && savedData && isAppReady) {
      saveDayHistory(lastSavedDate, {
        minFocused: savedData.minFocused || 0,
        pomodorosCompleted: savedData.pomodorosCompleted || 0,
        minDrifted: savedData.minDrifted || 0,
        driftsLogged: savedData.driftsLogged || 0,
        floorItems: savedData.floorItems || [],
        logs: savedData.logs || []
      }, activeUser);
    }

    // Interval to detect midnight rollover while the app is open
    const checkMidnightInterval = setInterval(() => {
      const currentDay = getLocalDateString();
      if (lastSavedDate && currentDay !== lastSavedDate) {
        // Midnight has passed! Force a page reload to trigger a clean slate
        window.location.reload();
      }
    }, 60000); // Check every minute

    return () => clearInterval(checkMidnightInterval);
  }, [isNewDay, lastSavedDate, activeUser, isAppReady]);

  const [historyData, setHistoryData] = useState(() => loadHistoryData(activeUser));

  // Navigation Tab State: 'focus' | 'archive' | 'analytics'
  const [activeTab, setActiveTab] = useState('focus');

  const [scheduleBlocks, setScheduleBlocks] = useState(() => savedData?.scheduleBlocks || initialScheduleBlocks);
  const [activeBlock, setActiveBlock] = useState(() => {
    const blocks = savedData?.scheduleBlocks || initialScheduleBlocks;
    if (savedData?.activeBlockId) {
      const found = blocks.find((b) => b.id === savedData.activeBlockId);
      if (found) return found;
    }
    const clockMatch = getActiveBlockForTime(blocks);
    return clockMatch || (blocks.length > 0 ? blocks[0] : null);
  });

  const [currentTaskIntent, setCurrentTaskIntent] = useState(() => savedData?.currentTaskIntent || '');
  
  const sanitizeSub = (sub) => {
    if (!sub) return undefined;
    const cleaned = sub.replace(/\s*\((?:Moved|Deferred)\s+to\s+(?:Tomorrow|Today)\)/gi, '').replace(/^(?:Moved|Deferred)\s+to\s+(?:Tomorrow|Today)$/gi, '').trim();
    return cleaned || undefined;
  };

  // Tomorrow's Task Floor Queue (tasks specifically selected to move to tomorrow's floor)
  const [tomorrowFloorItems, setTomorrowFloorItems] = useState(() => {
    const raw = isNewDay ? [] : (savedData?.tomorrowFloorItems || []);
    return raw.map((i) => ({ ...i, subtitle: sanitizeSub(i.subtitle) }));
  });

  // On a new day, combine any queued tomorrow floor items + remaining unfinished tasks, removing yesterday's finished/skipped tasks
  const [floorItems, setFloorItems] = useState(() => {
    if (!savedData?.floorItems && !savedData?.tomorrowFloorItems) return initialFloorItems;
    let list = [];
    if (isNewDay) {
      const queuedTomorrow = savedData.tomorrowFloorItems || [];
      const remainingUnfinished = (savedData.floorItems || []).filter((i) => !i.completed && !i.skipped);
      list = [...queuedTomorrow, ...remainingUnfinished];
    } else {
      list = savedData.floorItems || [];
    }
    const sanitized = list.map((i) => ({ ...i, subtitle: sanitizeSub(i.subtitle) }));
    return sanitized;
  });
  
  // Custom Session Duration (default 25 min = 1500 sec)
  const [selectedFocusDuration, setSelectedFocusDuration] = useState(savedData?.selectedFocusDuration || 25 * 60);

  // Timer State
  const [timeLeft, setTimeLeft] = useState(savedData?.timeLeft ?? (savedData?.selectedFocusDuration || 25 * 60));
  const [isRunning, setIsRunning] = useState(false);
  const [timerMode, setTimerMode] = useState(savedData?.timerMode || 'focus'); // 'focus' | 'break'
  
  // Ambient Sound Engine with multiple noise types
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
  const [ambientType, setAmbientType] = useState('sound_1'); // 'sound_1' .. 'sound_8'

  const [isZenMode, setIsZenMode] = useState(false);
  const [hydrationCountdown, setHydrationCountdown] = useState(HYDRATION_INTERVAL_SECS);
  
  // Hydration Tracker — automatically resets to 0 for a new day!
  const [waterGlasses, setWaterGlasses] = useState(isNewDay ? 0 : (savedData?.waterGlasses ?? 0));
  
  // Thoughts Vault — automatically clears completed items for a new day, while unclosed (uncompleted) items move to the next day!
  const [thoughtsVault, setThoughtsVault] = useState(() => {
    const items = savedData?.thoughtsVault || [];
    if (isNewDay) {
      return items.filter((i) => !i.completed && !i.note?.startsWith('[Tomorrow'));
    }
    return items;
  });

  // Daily Stats — automatically reset to 0 for a fresh start on a new day!
  const [minFocused, setMinFocused] = useState(isNewDay ? 0 : (savedData?.minFocused ?? 0));
  const [pomodorosCompleted, setPomodorosCompleted] = useState(isNewDay ? 0 : (savedData?.pomodorosCompleted ?? 0));
  const [minDrifted, setMinDrifted] = useState(isNewDay ? 0 : (savedData?.minDrifted ?? 0));
  const [driftsLogged, setDriftsLogged] = useState(isNewDay ? 0 : (savedData?.driftsLogged ?? 0));
  
  // Today's Logs — automatically reset to [] for a fresh start on a new day!
  const [logs, setLogs] = useState(isNewDay ? [] : (savedData?.logs || []));

  const hydrateAppState = (data) => {
    const blocks = data?.scheduleBlocks !== undefined ? data.scheduleBlocks : initialScheduleBlocks;
    setScheduleBlocks(blocks);
    if (blocks && blocks.length > 0) {
      if (data?.activeBlockId) {
        const found = blocks.find((b) => b.id === data.activeBlockId);
        setActiveBlock(found || getActiveBlockForTime(blocks) || blocks[0]);
      } else {
        setActiveBlock(getActiveBlockForTime(blocks) || blocks[0]);
      }
    } else {
      setActiveBlock(null);
    }
    setFloorItems(data?.floorItems !== undefined ? data.floorItems : initialFloorItems);
    setTomorrowFloorItems(data?.tomorrowFloorItems !== undefined ? data.tomorrowFloorItems : []);
    setCurrentTaskIntent(data?.currentTaskIntent !== undefined ? data.currentTaskIntent : '');
    setSelectedFocusDuration(data?.selectedFocusDuration || 25 * 60);
    setMinFocused(data?.minFocused ?? 0);
    setPomodorosCompleted(data?.pomodorosCompleted ?? 0);
    setMinDrifted(data?.minDrifted ?? 0);
    setDriftsLogged(data?.driftsLogged ?? 0);
    setWaterGlasses(data?.waterGlasses ?? 0);
    setThoughtsVault(data?.thoughtsVault || []);
    setLogs(data?.logs || []);
  };

  // Supabase Auth, Session Listener, Realtime Cross-Browser Sync & URL Recovery / Error Detection
  useEffect(() => {
    // Check URL hash for error or recovery type
    const hash = window.location.hash || '';
    if (hash) {
      if (hash.includes('error=access_denied') || hash.includes('otp_expired') || hash.includes('invalid+or+has+expired')) {
        setIsAuthModalOpen(true);
        setAuthInitialMode('forgot');
        setAuthInitialError('The password reset link has expired or is invalid. Please request a fresh reset link below.');
        window.history.replaceState(null, '', window.location.pathname);
      } else if (hash.includes('type=recovery')) {
        setIsAuthModalOpen(true);
        setAuthInitialMode('updatePassword');
        window.history.replaceState(null, '', window.location.pathname);
      }
    }

    let realtimeChannel = null;

    if (isSupabaseConfigured && supabase) {
      const syncSessionData = async (user) => {
        if (!user) {
          setIsAppReady(true);
          return;
        }

        const username = user.user_metadata?.username || user.email.split('@')[0];
        setActiveUserState(username);
        setActiveUser(username, user.email);

        try {
          const [cloudData, cloudHistory] = await Promise.all([
            fetchCloudUserData(username, user.id),
            loadHistoryDataCloud(user.id, username)
          ]);

          if (cloudData) {
            hydrateAppState(cloudData);
          }
          if (cloudHistory && Object.keys(cloudHistory).length > 0) {
            setHistoryData(cloudHistory);
          }
        } catch (e) {
          console.warn('Initial cloud sync error:', e);
        } finally {
          setIsAppReady(true);
        }

        if (!realtimeChannel) {
          realtimeChannel = subscribeToCloudChanges(
            user.id,
            (newCloudState) => {
              if (newCloudState) {
                hydrateAppState(newCloudState);
              }
            },
            async () => {
              const updatedHist = await loadHistoryDataCloud(user.id, username);
              if (updatedHist) setHistoryData(updatedHist);
            }
          );
        }
      };

      const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setIsAuthModalOpen(true);
          setAuthInitialMode('updatePassword');
        }

        const user = session?.user || null;
        setSessionUser(user);
        await syncSessionData(user);
      });

      // Cross-browser auto-sync on tab focus or visibility change
      const handleWindowFocusSync = async () => {
        try {
          const currentUser = (await supabase.auth.getSession())?.data?.session?.user;
          if (currentUser) {
            const username = currentUser.user_metadata?.username || currentUser.email.split('@')[0];
            const [cloudData, cloudHistory] = await Promise.all([
              fetchCloudUserData(username, currentUser.id),
              loadHistoryDataCloud(currentUser.id, username)
            ]);
            if (cloudData) hydrateAppState(cloudData);
            if (cloudHistory && Object.keys(cloudHistory).length > 0) setHistoryData(cloudHistory);
          }
        } catch (e) {}
      };

      window.addEventListener('focus', handleWindowFocusSync);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') handleWindowFocusSync();
      });

      return () => {
        authListener?.subscription?.unsubscribe();
        if (realtimeChannel && supabase) {
          supabase.removeChannel(realtimeChannel);
        }
        window.removeEventListener('focus', handleWindowFocusSync);
      };
    } else {
      setIsAppReady(true);
    }
  }, []);

  const handleUserChanged = async (newUser) => {
    setIsAppReady(false);
    setActiveUser(newUser);
    setActiveUserState(newUser);

    if (newUser !== 'Guest') {
      try {
        const session = (await supabase?.auth.getSession())?.data?.session;
        const targetUid = session?.user?.id;
        
        const [cloudData, cloudHistory] = await Promise.all([
          fetchCloudUserData(newUser, targetUid),
          loadHistoryDataCloud(targetUid, newUser)
        ]);

        if (cloudData) {
          hydrateAppState(cloudData);
        } else {
          const userData = loadAppData(newUser);
          hydrateAppState(userData);
        }

        if (cloudHistory && Object.keys(cloudHistory).length > 0) {
          setHistoryData(cloudHistory);
        } else {
          const userHistory = loadHistoryData(newUser);
          setHistoryData(userHistory || {});
        }
      } catch (e) {
        console.error('Error switching user data:', e);
      } finally {
        setIsAppReady(true);
      }
    } else {
      const userData = loadAppData('Guest');
      hydrateAppState(userData || {
        scheduleBlocks: [],
        floorItems: [],
        tomorrowFloorItems: [],
        currentTaskIntent: '',
        selectedFocusDuration: 25 * 60,
        minFocused: 0,
        pomodorosCompleted: 0,
        minDrifted: 0,
        driftsLogged: 0,
        waterGlasses: 0,
        thoughtsVault: [],
        logs: []
      });

      const userHistory = loadHistoryData('Guest');
      setHistoryData(userHistory || {});
      setIsAppReady(true);
    }
  };

  // Modal States
  const [isDriftModalOpen, setIsDriftModalOpen] = useState(false);
  const [isIntentionalBreakOpen, setIsIntentionalBreakOpen] = useState(false);
  const [isThoughtVaultOpen, setIsThoughtVaultOpen] = useState(false);
  const [isHydrationAlertOpen, setIsHydrationAlertOpen] = useState(false);
  const [isOvertimeOpen, setIsOvertimeOpen] = useState(false);
  const [isTaskOvertimeModalOpen, setIsTaskOvertimeModalOpen] = useState(false);
  const [overtimeTask, setOvertimeTask] = useState(null);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [isForestModalOpen, setIsForestModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [unfinishedForTransfer, setUnfinishedForTransfer] = useState([]);

  // Calculate Streaks
  const streakInfo = calculateStreak(historyData);

  // Timer status text
  let timerStatus = 'Stopped.';
  if (isRunning) {
    timerStatus = timerMode === 'focus' ? 'Focusing...' : 'Break time...';
  } else if (timeLeft < (timerMode === 'focus' ? selectedFocusDuration : BREAK_TIME)) {
    timerStatus = 'Paused.';
  }

  // Real-Time System Clock Auto-Sync Effect
  useEffect(() => {
    const checkClock = () => {
      const clockMatch = getActiveBlockForTime(scheduleBlocks);
      if (clockMatch && (!activeBlock || clockMatch.id !== activeBlock.id) && !isRunning) {
        setActiveBlock(clockMatch);
      }
    };
    checkClock();
    const interval = setInterval(checkClock, 30000);
    return () => clearInterval(interval);
  }, [scheduleBlocks, activeBlock, isRunning]);

  // Request Native Desktop Notification Permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Hydration Alert Interval Effect with Native Desktop Notifications
  useEffect(() => {
    const timer = setInterval(() => {
      setHydrationCountdown((prev) => {
        if (prev <= 1) {
          setIsHydrationAlertOpen(true);
          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification('💧 Time to Drink Water!', {
                body: 'It has been 45 minutes. Log a glass of water to keep your mind sharp and focused!',
                tag: 'hydration-alert'
              });
            } catch (e) {
              console.log('Desktop notification failed', e);
            }
          }
          return HYDRATION_INTERVAL_SECS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timerEndTimeRef = useRef(null);
  const taskElapsedLastTickRef = useRef(null);

  // Real-Time Timestamp Delta Timer Tick Engine (resilient to background tab throttling & minimizing)
  useEffect(() => {
    let interval = null;

    const updateTimerTick = () => {
      if (!isRunning || !timerEndTimeRef.current) return;

      const now = Date.now();
      const remainingSecs = Math.max(0, Math.round((timerEndTimeRef.current - now) / 1000));
      
      setTimeLeft(remainingSecs);

      // Track active floor task elapsed seconds based on wall-clock delta!
      if (timerMode === 'focus' && activeTaskId && taskElapsedLastTickRef.current) {
        const deltaSecs = Math.floor((now - taskElapsedLastTickRef.current) / 1000);
        if (deltaSecs >= 1) {
          taskElapsedLastTickRef.current = now;
          setFloorItems((prev) => {
            let triggeredOvertime = false;
            let targetTask = null;
            const nextItems = prev.map((item) => {
              if (item.id === activeTaskId) {
                const currentElapsed = item.elapsedSeconds || 0;
                const newElapsed = currentElapsed + deltaSecs;
                if (item.estimatedMinutes && currentElapsed < item.estimatedMinutes * 60 && newElapsed >= item.estimatedMinutes * 60) {
                  triggeredOvertime = true;
                  targetTask = { ...item, elapsedSeconds: newElapsed };
                }
                return { ...item, elapsedSeconds: newElapsed };
              }
              return item;
            });

            if (triggeredOvertime && targetTask) {
              setOvertimeTask(targetTask);
              setIsTaskOvertimeModalOpen(true);
              setIsRunning(false);
              timerEndTimeRef.current = null;
              playTaskOvertimeSound();
            }
            return nextItems;
          });
        }
      }

      // When timer reaches 0 (either while watching or when tab becomes visible after background period)
      if (remainingSecs <= 0) {
        timerEndTimeRef.current = null;
        taskElapsedLastTickRef.current = null;

        if (timerMode === 'focus') {
          playPomodoroCompleteSound();
          playBreakStartSound();
          const addedMins = Math.round(selectedFocusDuration / 60);
          setMinFocused((prev) => prev + addedMins);
          setPomodorosCompleted((prev) => prev + 1);
          setLogs((prev) => [
            {
              type: 'pomodoro',
              reason: `Completed Pomodoro (${addedMins}m): ${currentTaskIntent || activeBlock?.title || 'Focus Session'}`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            },
            ...prev
          ]);
          setTimerMode('break');
          setTimeLeft(BREAK_TIME);
          setIsIntentionalBreakOpen(true);
        } else {
          playBreakCompleteSound();
          setTimerMode('focus');
          setTimeLeft(selectedFocusDuration);
        }
        setIsRunning(false);
      }
    };

    if (isRunning) {
      if (!timerEndTimeRef.current) {
        timerEndTimeRef.current = Date.now() + timeLeft * 1000;
        taskElapsedLastTickRef.current = Date.now();
      }

      interval = setInterval(updateTimerTick, 250);

      // Re-evaluates timer delta immediately when user returns to tab!
      const handleVisibilityOrFocusChange = () => {
        if (document.visibilityState === 'visible') {
          updateTimerTick();
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityOrFocusChange);
      window.addEventListener('focus', handleVisibilityOrFocusChange);

      return () => {
        if (interval) clearInterval(interval);
        document.removeEventListener('visibilitychange', handleVisibilityOrFocusChange);
        window.removeEventListener('focus', handleVisibilityOrFocusChange);
      };
    } else {
      timerEndTimeRef.current = null;
      taskElapsedLastTickRef.current = null;
    }
  }, [isRunning, timerMode, selectedFocusDuration, currentTaskIntent, activeBlock, activeTaskId]);

  // Persist App Data
  useEffect(() => {
    if (!isAppReady) {
      return;
    }

    const todayStr = getLocalDateString();
    
    saveAppData({
      lastSavedDate: todayStr,
      scheduleBlocks,
      activeBlockId: activeBlock?.id || null,
      currentTaskIntent,
      floorItems,
      tomorrowFloorItems,
      selectedFocusDuration,
      timeLeft,
      timerMode,
      minFocused,
      pomodorosCompleted,
      minDrifted,
      driftsLogged,
      waterGlasses,
      thoughtsVault,
      logs
    }, activeUser);

    const historyPayload = {
      minFocused,
      pomodorosCompleted,
      minDrifted,
      driftsLogged,
      floorItems,
      logs
    };

    saveDayHistory(todayStr, historyPayload, activeUser);

    // Sync to Supabase DB when configured & user logged in (not guest)
    if (activeUser !== 'Guest' && sessionUser) {
      syncUserDataToCloud(activeUser, {
        scheduleBlocks,
        activeBlockId: activeBlock?.id || null,
        currentTaskIntent,
        floorItems,
        tomorrowFloorItems,
        selectedFocusDuration,
        minFocused,
        pomodorosCompleted,
        minDrifted,
        driftsLogged,
        waterGlasses,
        thoughtsVault,
        logs
      }, sessionUser);

      saveDayHistoryCloud(todayStr, historyPayload, sessionUser?.id, loadHistoryData(activeUser));
    }

    setHistoryData(loadHistoryData(activeUser));
  }, [
    isAppReady,
    activeUser,
    scheduleBlocks,
    activeBlock,
    currentTaskIntent,
    floorItems,
    tomorrowFloorItems,
    selectedFocusDuration,
    timeLeft,
    timerMode,
    minFocused,
    pomodorosCompleted,
    minDrifted,
    driftsLogged,
    waterGlasses,
    thoughtsVault,
    logs
  ]);

  // Ambient sound handlers
  const handleToggleAmbient = () => {
    if (isAmbientPlaying) {
      stopAmbientSound();
      setIsAmbientPlaying(false);
    } else {
      startAmbientSound(ambientType);
      setIsAmbientPlaying(true);
    }
  };

  const handleChangeAmbientType = (newType) => {
    setAmbientType(newType);
    startAmbientSound(newType);
    setIsAmbientPlaying(true);
  };

  // Overtime Schedule Shifting Engine
  const handleShiftScheduleOvertime = (addedMinutes) => {
    setScheduleBlocks((prevBlocks) => {
      const activeIdx = activeBlock ? prevBlocks.findIndex((b) => b.id === activeBlock.id) : -1;
      if (activeIdx === -1) return prevBlocks;

      return prevBlocks.map((block, idx) => {
        if (idx < activeIdx) return block;
        const parts = block.time.split(/[-–—]/);
        if (parts.length === 2) {
          const shiftStr = (tStr, delta) => {
            const [h, m] = tStr.trim().split(':').map((n) => parseInt(n, 10));
            const totalMins = ((h || 0) * 60 + (m || 0) + delta) % (24 * 60);
            const newH = Math.floor(totalMins / 60);
            const newM = totalMins % 60;
            return `${newH}:${newM.toString().padStart(2, '0')}`;
          };
          const newStart = shiftStr(parts[0], idx === activeIdx ? 0 : addedMinutes);
          const newEnd = shiftStr(parts[1], addedMinutes);
          return { ...block, time: `${newStart} – ${newEnd}` };
        }
        return block;
      });
    });
  };

  // Actions
  const handleStartTask = (id) => {
    unlockAudioContext();
    if (activeTaskId === id && isRunning) {
      setIsRunning(false);
    } else {
      setActiveTaskId(id);
      setTimerMode('focus');
      
      const task = floorItems.find(i => i.id === id);
      if (task) {
        const elapsedSecs = task.elapsedSeconds || 0;
        const totalEstSecs = (task.estimatedMinutes || 25) * 60;
        const remSecs = Math.max(60, totalEstSecs - elapsedSecs);

        // Dynamically compute timer duration for this task: standard 25-min Pomodoro or remaining task time if less!
        const targetDuration = Math.min(25 * 60, remSecs);
        setSelectedFocusDuration(targetDuration);
        setTimeLeft(targetDuration);

        if (task.title !== currentTaskIntent) {
          setCurrentTaskIntent(task.title);
        }
      }
      
      setIsRunning(true);
    }
  };

  const handleTaskAddMoreTime = (addMins) => {
    setFloorItems(prev => prev.map(item => {
      if (item.id === overtimeTask?.id) {
        return { ...item, estimatedMinutes: (item.estimatedMinutes || 0) + addMins };
      }
      return item;
    }));
    setIsTaskOvertimeModalOpen(false);
    setOvertimeTask(null);
    setIsRunning(true);
  };

  const handleTaskMarkComplete = () => {
    if (overtimeTask) {
      handleToggleFloorItem(overtimeTask.id);
    }
    setIsTaskOvertimeModalOpen(false);
    setOvertimeTask(null);
  };

  const handleStartPause = () => {
    unlockAudioContext();
    if (!isRunning) {
      timerEndTimeRef.current = Date.now() + timeLeft * 1000;
      taskElapsedLastTickRef.current = Date.now();
      setIsRunning(true);
    } else {
      timerEndTimeRef.current = null;
      taskElapsedLastTickRef.current = null;
      setIsRunning(false);
    }
  };

  const handleSkipBreak = () => {
    setIsRunning(false);
    setTimerMode('focus');
    setTimeLeft(selectedFocusDuration);
  };

  const handleToggleFloorItem = (id) => {
    const targetItem = floorItems.find((item) => item.id === id);
    if (!targetItem) return;

    const nextState = !targetItem.completed;

    setFloorItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: nextState } : item))
    );

    if (nextState) {
      const minsElapsed = Math.floor((targetItem.elapsedSeconds || 0) / 60);
      const estMins = targetItem.estimatedMinutes || 25;
      
      setLogs((prev) => [
        {
          type: 'task',
          reason: `Completed Floor task: ${targetItem.title} (Took ${minsElapsed}m / Est. ${estMins}m)`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...prev
      ]);

      if (activeTaskId === id) {
        setActiveTaskId(null);
        setIsRunning(false);
      }

      playTaskCompleteSound();
      confetti({
        particleCount: 60,
        spread: 50,
        origin: { y: 0.8 }
      });

      // Check if all floor items are now completed
      const allWillBeCompleted = floorItems.every(item => item.id === id ? true : item.completed);
      if (allWillBeCompleted) {
        setTimeout(() => {
          playLevelUpSound();
          confetti({
            particleCount: 200,
            spread: 120,
            origin: { y: 0.5 }
          });
        }, 300); // slight delay for dramatic effect
      }
    } else {
      // Task was unchecked/untoggled — remove completion log for this task
      setLogs((prev) => prev.filter(log => !(log.reason && log.reason.includes(`Completed Floor task: ${targetItem.title}`))));
    }
  };

  const handleAddFloorItem = (newItem) => {
    setFloorItems((prev) => [...prev, newItem]);
  };

  const handleUpdateFloorItem = (updatedItem) => {
    setFloorItems((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? { ...item, ...updatedItem } : item))
    );

    if (updatedItem.skipped && activeTaskId === updatedItem.id) {
      setActiveTaskId(null);
      setIsRunning(false);
    }
  };

  const handleReorderFloorItems = (newItems) => {
    setFloorItems(newItems);
  };

  const handleDeleteFloorItem = (id) => {
    const targetItem = floorItems.find((item) => item.id === id);
    setFloorItems((prev) => prev.filter((item) => item.id !== id));
    
    // Automatically remove logs related to this deleted task
    if (targetItem) {
      setLogs((prev) => prev.filter((log) => !(log.reason && log.reason.includes(targetItem.title))));
    }

    if (activeTaskId === id) {
      setActiveTaskId(null);
      setIsRunning(false);
    }
  };

  const handleDeleteLogItem = (indexToDelete) => {
    setLogs((prev) => prev.filter((_, i) => i !== indexToDelete));
  };

  const handleResetFloor = () => {
    setFloorItems(initialFloorItems);
    setActiveTaskId(null);
    setIsRunning(false);
  };

  const handleLogDrift = (driftObj) => {
    playDriftSound();
    const addedDriftMins = driftObj.driftMinutes || 1;
    setDriftsLogged((prev) => prev + 1);
    setMinDrifted((prev) => prev + addedDriftMins);
    setLogs((prev) => [driftObj, ...prev]);

    if (driftObj.note && driftObj.note.trim() !== '') {
      setThoughtsVault((prev) => [
        {
          text: driftObj.note.trim(),
          reason: driftObj.reason,
          note: driftObj.note.trim(),
          timestamp: driftObj.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },
        ...prev
      ]);
    }
  };

  const handleLogWaterGlass = () => {
    playWaterBubbleSound();
    setWaterGlasses((prev) => Math.min(8, prev + 1));
    setHydrationCountdown(HYDRATION_INTERVAL_SECS);
  };

  const handleClearToday = () => {
    if (window.confirm('Clear all today logs and counters?')) {
      setLogs([]);
      setMinFocused(0);
      setPomodorosCompleted(0);
      setMinDrifted(0);
      setDriftsLogged(0);
      setWaterGlasses(0);
    }
  };

  const handleSelectBlock = (block) => {
    setActiveBlock(block);
  };

  // Gamification: Virtual Tree Growth
  let treeEmoji = '🌰';
  let treeStageText = 'Seed planted...';
  if (pomodorosCompleted >= 1) { treeEmoji = '🌱'; treeStageText = 'Sprouting!'; }
  if (pomodorosCompleted >= 2) { treeEmoji = '🌿'; treeStageText = 'Growing steadily'; }
  if (pomodorosCompleted >= 3) { treeEmoji = '🪴'; treeStageText = 'Flourishing!'; }
  if (pomodorosCompleted >= 4) { treeEmoji = '🌳'; treeStageText = 'Mighty Focus Tree!'; }
  if (driftsLogged > 0) { treeEmoji = '🥀'; treeStageText = 'Wilted by distraction...'; }

  const handleOpenTransferModal = (unfinishedTasks) => {
    if (!unfinishedTasks || unfinishedTasks.length === 0) return;
    setUnfinishedForTransfer(unfinishedTasks);
    setIsTransferModalOpen(true);
  };

  const handleConfirmTransfer = (selectedTasks) => {
    if (!selectedTasks || selectedTasks.length === 0) return;

    const selectedIds = selectedTasks.map((t) => t.id);

    // 1. Remove selected tasks from Today's Floor
    setFloorItems((prev) => prev.filter((item) => !selectedIds.includes(item.id)));

    // 2. Add selected tasks directly to Tomorrow's Task FLOOR Queue (NOT in vault!)
    const cleanSub = (sub) => {
      if (!sub) return undefined;
      const cleaned = sub.replace(/\s*\((?:Moved|Deferred)\s+to\s+(?:Tomorrow|Today)\)/gi, '').replace(/^(?:Moved|Deferred)\s+to\s+(?:Tomorrow|Today)$/gi, '').trim();
      return cleaned || undefined;
    };

    const queuedTomorrow = selectedTasks.map((t) => ({
      ...t,
      id: `tomorrow-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      completed: false,
      skipped: false,
      elapsedSeconds: 0,
      subtitle: cleanSub(t.subtitle)
    }));

    setTomorrowFloorItems((prev) => [...prev, ...queuedTomorrow]);

    setLogs((prev) => [
      {
        type: 'task',
        reason: `Transferred ${selectedTasks.length} selected task(s) directly to Tomorrow's Task Floor`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      ...prev
    ]);
  };

  const handleStartFreshNewDay = () => {
    if (window.confirm("Start fresh for a new day? Today's stats & log will be saved to archive, and daily counters will reset to 0.")) {
      const todayDate = getLocalDateString();

      // 1. Save current record to Daily Logs & Monthly Analytics history
      saveDayHistory(todayDate, {
        minFocused,
        pomodorosCompleted,
        minDrifted,
        driftsLogged,
        floorItems,
        logs
      }, activeUser);

      // 2. Reset daily counters to 0 for a fresh start!
      setMinFocused(0);
      setPomodorosCompleted(0);
      setMinDrifted(0);
      setDriftsLogged(0);
      setWaterGlasses(0);
      setLogs([]);

      // 3. Clean vault: keep ONLY uncompleted (unclosed) thoughts, carrying them over to the new day!
      setThoughtsVault((prev) => prev.filter((i) => !i.completed && !i.note?.startsWith('[Tomorrow')));

      // 4. Move queued tomorrow tasks onto Today's Floor and clear finished/skipped tasks
      const remainingUnfinished = floorItems.filter((i) => !i.completed && !i.skipped);
      const newTodayFloor = [...tomorrowFloorItems, ...remainingUnfinished].map(i => ({
        ...i,
        subtitle: sanitizeSub(i.subtitle)
      }));
      setFloorItems(newTodayFloor.length > 0 ? newTodayFloor : initialFloorItems);
      setTomorrowFloorItems([]);

      setHistoryData(loadHistoryData(activeUser));
      alert("🌅 Fresh new day started! Daily counters reset to 0, unclosed vault items moved to today, and yesterday's log saved to archive.");
    }
  };

  // Tomorrow's Floor Handlers
  const handleAddTomorrowItem = (item) => {
    setTomorrowFloorItems((prev) => [...prev, item]);
  };

  const handleUpdateTomorrowItem = (id, updates) => {
    setTomorrowFloorItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDeleteTomorrowItem = (id) => {
    setTomorrowFloorItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMoveTomorrowItemToToday = (id) => {
    const item = tomorrowFloorItems.find((i) => i.id === id);
    if (!item) return;

    const cleanedSub = item.subtitle ? item.subtitle.replace(/\s*\((?:Moved|Deferred)\s+to\s+(?:Tomorrow|Today)\)/gi, '').replace(/^(?:Moved|Deferred)\s+to\s+(?:Tomorrow|Today)$/gi, '').trim() : undefined;

    setTomorrowFloorItems((prev) => prev.filter((i) => i.id !== id));
    setFloorItems((prev) => [
      ...prev,
      {
        ...item,
        id: `floor-${Date.now()}`,
        subtitle: cleanedSub || undefined
      }
    ]);
  };

  const handleClearTomorrowItems = () => {
    if (window.confirm("Clear all planned tasks for tomorrow?")) {
      setTomorrowFloorItems([]);
    }
  };

  return (
    <div className={`app-container ${isZenMode ? 'zen-mode-active' : ''}`}>
      <main className="app-content">
        {/* Navigation Header */}
        {!isZenMode && (
          <NavigationHeader
            activeTab={activeTab}
            onSelectTab={(tab) => setActiveTab(tab)}
            streakCount={streakInfo.currentStreak}
            activeUser={activeUser}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            tomorrowCount={tomorrowFloorItems.length}
          />
        )}

        {/* TAB 1: FOCUS TODAY */}
        {activeTab === 'focus' && (
          <div className="app-dashboard-grid">
            {/* Left Main Column */}
            <div className="app-main-column">
              <ActiveFocusCard
                activeBlock={activeBlock}
                currentTaskIntent={currentTaskIntent}
                setCurrentTaskIntent={setCurrentTaskIntent}
                timeLeft={timeLeft}
                isRunning={isRunning}
                timerMode={timerMode}
                timerStatus={timerStatus}
                onStartPause={handleStartPause}
                onSkipBreak={handleSkipBreak}
                onOpenDriftModal={() => {
                setIsRunning(false);
                setIsDriftModalOpen(true);
              }}
                selectedFocusDuration={selectedFocusDuration}
                onChangeFocusDuration={(d) => {
                  setSelectedFocusDuration(d);
                  if (!isRunning && timerMode === 'focus') setTimeLeft(d);
                }}
                isAmbientPlaying={isAmbientPlaying}
                onToggleAmbient={handleToggleAmbient}
                ambientType={ambientType}
                onChangeAmbientType={handleChangeAmbientType}
                onToggleZenMode={() => setIsZenMode(!isZenMode)}
                onOpenVault={() => setIsThoughtVaultOpen(true)}
                vaultCount={thoughtsVault.filter(i => !i.completed).length}
              />

              {!isZenMode && (
                <>
                  <TodayFloorCard
                    floorItems={floorItems}
                    onToggleItem={handleToggleFloorItem}
                    onAddItem={handleAddFloorItem}
                    onUpdateItem={handleUpdateFloorItem}
                    onDeleteItem={handleDeleteFloorItem}
                    onResetFloor={handleResetFloor}
                    activeTaskId={activeTaskId}
                    onStartTask={handleStartTask}
                    onReorderItems={handleReorderFloorItems}
                    onDeferUnfinishedToTomorrow={handleOpenTransferModal}
                    onStartFreshNewDay={handleStartFreshNewDay}
                  />

                  <TodayLogCard
                    logs={logs}
                    onClearToday={handleClearToday}
                    onDeleteLogItem={handleDeleteLogItem}
                  />
                </>
              )}
            </div>

            {/* Right Side Panel for Secondary / Supporting Widgets */}
            {!isZenMode && (
              <div className="app-side-column">
                {/* Gamification: Virtual Tree & Live Growth Stage */}
                {(() => {
                  const currentPomSecs = timerMode === 'focus' ? (selectedFocusDuration - timeLeft) : 0;
                  const livePct = isRunning && timerMode === 'focus' 
                    ? Math.min(100, Math.max(0, Math.round((currentPomSecs / selectedFocusDuration) * 100)))
                    : 0;

                  const isWilting = driftsLogged > 0;
                  
                  let treeEmoji = '🌰';
                  let statusTitle = 'Seed in Soil (Ready)';
                  let statusColor = '#166534';
                  let badgeText = `${livePct}%`;

                  if (isWilting) {
                    treeEmoji = '🥀';
                    statusTitle = `Tree Wilting (${driftsLogged} Drifts)`;
                    statusColor = '#991B1B';
                    badgeText = '⚠️ Wilting';
                  } else if (isRunning && timerMode === 'focus') {
                    if (livePct < 25) {
                      treeEmoji = '🌰';
                      statusTitle = `Seed Germinating (${livePct}%)`;
                    } else if (livePct < 50) {
                      treeEmoji = '🌱';
                      statusTitle = `Sprouting Seedling (${livePct}%)`;
                    } else if (livePct < 80) {
                      treeEmoji = '🌿';
                      statusTitle = `Growing Sapling (${livePct}%)`;
                    } else {
                      treeEmoji = '🌳';
                      statusTitle = `Flourishing Bloom (${livePct}%)`;
                    }
                    badgeText = `${livePct}%`;
                  } else if (pomodorosCompleted > 0) {
                    treeEmoji = pomodorosCompleted >= 8 ? '🌲' : pomodorosCompleted >= 4 ? '🌿' : '🌱';
                    statusTitle = `Level ${Math.floor(pomodorosCompleted / 4) + 1} (${pomodorosCompleted} Harvested)`;
                    badgeText = 'Ready';
                  }

                  return (
                    <div
                      style={{
                        backgroundColor: isWilting ? '#FEF2F2' : '#F0FDF4',
                        border: `1.5px solid ${isWilting ? '#FCA5A5' : '#86EFAC'}`,
                        borderRadius: '16px',
                        padding: '1rem 1.1rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: isWilting ? '0 4px 14px rgba(239, 68, 68, 0.15)' : '0 4px 12px rgba(22, 163, 74, 0.08)'
                      }}
                      onClick={() => setIsForestModalOpen(true)}
                      title="Click to view 3D Terrain & Forest Biome"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ fontSize: '2.4rem', lineHeight: 1, filter: isWilting ? 'drop-shadow(0 0 6px rgba(239, 68, 68, 0.4))' : 'none' }}>
                            {treeEmoji}
                          </div>
                          <div>
                            <h4 style={{ margin: '0 0 0.15rem 0', color: isWilting ? '#991B1B' : '#166534', fontSize: '0.95rem', fontWeight: '800' }}>
                              Today's Focus Forest
                            </h4>
                            <div style={{ fontSize: '0.78rem', color: isWilting ? '#B91C1C' : '#15803D', fontWeight: '700' }}>
                              {statusTitle}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{
                            fontSize: '0.75rem', padding: '0.35rem 0.65rem',
                            backgroundColor: '#FFFFFF',
                            borderColor: isWilting ? '#FCA5A5' : '#86EFAC',
                            color: isWilting ? '#DC2626' : '#15803D',
                            fontWeight: '800'
                          }}
                          onClick={() => setIsForestModalOpen(true)}
                          title="Click to view your 3D Forest Land"
                        >
                          {treeEmoji} View Land
                        </button>
                      </div>

                      <div style={{ width: '100%' }}>
                        <div style={{
                          display: 'flex', justifyContent: 'space-between',
                          fontSize: '0.68rem', fontWeight: '800',
                          color: isWilting ? '#991B1B' : '#166534',
                          marginBottom: '0.3rem', letterSpacing: '0.05em'
                        }}>
                          <span>{isWilting ? 'VITALITY REDUCED BY DRIFTS' : 'GROWTH PROGRESS'}</span>
                          <span>{badgeText}</span>
                        </div>
                        <div style={{
                          width: '100%', height: '7px',
                          backgroundColor: isWilting ? '#FEE2E2' : '#DCFCE7',
                          borderRadius: '999px', overflow: 'hidden',
                          border: `1px solid ${isWilting ? '#FCA5A5' : '#86EFAC'}`
                        }}>
                          <div style={{
                            width: `${Math.max(4, isRunning && timerMode === 'focus' ? livePct : (isWilting ? 100 : (pomodorosCompleted > 0 ? 100 : 0)))}%`,
                            height: '100%',
                            background: isWilting ? 'linear-gradient(90deg, #EF4444, #B91C1C)' : 'linear-gradient(90deg, #10B981, #059669)',
                            borderRadius: '999px',
                            transition: 'width 0.3s ease'
                          }} />
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <HydrationWidget
                  waterGlasses={waterGlasses}
                  onLogGlass={handleLogWaterGlass}
                  onResetWater={() => setWaterGlasses(0)}
                />

                <StatsOverview
                  minFocused={minFocused}
                  pomodorosCompleted={pomodorosCompleted}
                  minDrifted={minDrifted}
                  driftsLogged={driftsLogged}
                />

                <ScheduleCard
                  scheduleBlocks={scheduleBlocks}
                  activeBlockId={activeBlock?.id || null}
                  onSelectBlock={handleSelectBlock}
                  onOpenPlanner={() => setIsPlannerOpen(true)}
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TOMORROW'S FLOOR */}
        {activeTab === 'tomorrow' && !isZenMode && (
          <TomorrowFloorCard
            tomorrowFloorItems={tomorrowFloorItems}
            onAddTomorrowItem={handleAddTomorrowItem}
            onUpdateTomorrowItem={handleUpdateTomorrowItem}
            onDeleteTomorrowItem={handleDeleteTomorrowItem}
            onMoveTomorrowItemToToday={handleMoveTomorrowItemToToday}
            onClearTomorrowItems={handleClearTomorrowItems}
          />
        )}

        {/* TAB 3: DAILY LOGS ARCHIVE */}
        {activeTab === 'archive' && !isZenMode && (
          <DailyLogsArchive historyData={historyData} />
        )}

        {/* TAB 3: MONTHLY ANALYTICS & HEATMAP */}
        {activeTab === 'analytics' && !isZenMode && (
          <MonthlyAnalytics historyData={historyData} />
        )}

        {isZenMode && (
          <div className="zen-exit-banner">
            <button className="btn btn-secondary" onClick={() => setIsZenMode(false)}>
              Exit Zen Mode
            </button>
          </div>
        )}
      </main>

      {/* Modals & Dialogs */}
      <DriftModal
        isOpen={isDriftModalOpen}
        onClose={() => setIsDriftModalOpen(false)}
        onLogDrift={handleLogDrift}
      />

      <IntentionalBreakModal
        isOpen={isIntentionalBreakOpen}
        onClose={() => setIsIntentionalBreakOpen(false)}
        onStartNextPomodoro={() => {
          setIsIntentionalBreakOpen(false);
          setTimerMode('focus');
          setTimeLeft(selectedFocusDuration);
          setIsRunning(true);
        }}
      />

      <ThoughtVaultModal
        isOpen={isThoughtVaultOpen}
        onClose={() => setIsThoughtVaultOpen(false)}
        vaultItems={thoughtsVault}
        onAddThought={(note) =>
          setThoughtsVault((prev) => [
            ...prev,
            {
              note,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              completed: false
            }
          ])
        }
        onToggleItemComplete={(idx) =>
          setThoughtsVault((prev) =>
            prev.map((item, i) => (i === idx ? { ...item, completed: !item.completed } : item))
          )
        }
        onEditItem={(idx, newNote) =>
          setThoughtsVault((prev) =>
            prev.map((item, i) => (i === idx ? { ...item, note: newNote } : item))
          )
        }
        onDeleteItem={(idx) => setThoughtsVault((prev) => prev.filter((_, i) => i !== idx))}
        onClearVault={() => setThoughtsVault([])}
      />

      <HydrationAlertModal
        isOpen={isHydrationAlertOpen}
        onClose={() => setIsHydrationAlertOpen(false)}
        onLogGlass={handleLogWaterGlass}
        onSnooze={() => {
          setIsHydrationAlertOpen(false);
          setHydrationCountdown(10 * 60);
        }}
      />

      <OvertimeModal
        isOpen={isOvertimeOpen}
        onClose={() => setIsOvertimeOpen(false)}
        activeBlock={activeBlock}
        onCompleteBlock={() => {
          if (!activeBlock) return;
          const idx = scheduleBlocks.findIndex((b) => b.id === activeBlock.id);
          if (idx !== -1 && idx + 1 < scheduleBlocks.length) {
            setActiveBlock(scheduleBlocks[idx + 1]);
          }
        }}
        onAddOvertime={(mins) => handleShiftScheduleOvertime(mins)}
        onOpenPlanner={() => setIsPlannerOpen(true)}
      />

      <TaskOvertimeModal
        isOpen={isTaskOvertimeModalOpen}
        onClose={() => setIsTaskOvertimeModalOpen(false)}
        task={overtimeTask}
        onAddMoreTime={handleTaskAddMoreTime}
        onMarkComplete={handleTaskMarkComplete}
      />

      <SchedulePlannerModal
        isOpen={isPlannerOpen}
        onClose={() => setIsPlannerOpen(false)}
        scheduleBlocks={scheduleBlocks}
        onSaveSchedule={(newBlocks) => setScheduleBlocks(newBlocks)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthInitialError('');
          setAuthInitialMode('signin');
        }}
        activeUser={activeUser}
        onUserChanged={handleUserChanged}
        sessionUser={sessionUser}
        initialMode={authInitialMode}
        initialErrorMsg={authInitialError}
      />

      <FocusForestModal
        isOpen={isForestModalOpen}
        onClose={() => setIsForestModalOpen(false)}
        pomodorosCompleted={pomodorosCompleted}
        minFocused={minFocused}
        driftsLogged={driftsLogged}
        selectedFocusDuration={selectedFocusDuration}
        timeLeft={timeLeft}
        isRunning={isRunning}
        timerMode={timerMode}
      />

      <TransferTasksModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        unfinishedTasks={unfinishedForTransfer}
        onConfirmTransfer={handleConfirmTransfer}
      />
    </div>
  );
}
