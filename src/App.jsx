import React, { useState, useEffect } from 'react';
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
import MonthlyAnalytics from './components/MonthlyAnalytics';
import AuthModal from './components/AuthModal';
import FocusForestModal from './components/FocusForestModal';

import { initialFloorItems, initialScheduleBlocks, loadAppData, saveAppData } from './utils/storage';
import { loadHistoryData, saveDayHistory, calculateStreak, getLocalDateString } from './utils/historyStorage';
import { getActiveUser, setActiveUser, loadScopedUserData, saveScopedUserData } from './utils/userAuthStorage';
import { playTimerCompleteSound, playDriftSound, startAmbientSound, stopAmbientSound } from './utils/audio';
import { playTaskCompleteSound, playLevelUpSound, playTaskOvertimeSound, playPomodoroCompleteSound, playBreakCompleteSound } from './utils/soundEngine';
import confetti from 'canvas-confetti';

const BREAK_TIME = 5 * 60; // 5 minutes break
const HYDRATION_INTERVAL_SECS = 45 * 60; // 45 minutes

export default function App() {
  const savedData = loadAppData();
  const [historyData, setHistoryData] = useState(() => loadHistoryData());

  // Navigation Tab State: 'focus' | 'archive' | 'analytics'
  const [activeTab, setActiveTab] = useState('focus');

  const [scheduleBlocks, setScheduleBlocks] = useState(savedData?.scheduleBlocks || initialScheduleBlocks);
  const [activeBlock, setActiveBlock] = useState(() => {
    if (savedData?.activeBlockId) {
      const found = (savedData?.scheduleBlocks || initialScheduleBlocks).find(b => b.id === savedData.activeBlockId);
      if (found) return found;
    }
    const clockMatch = getActiveBlockForTime(initialScheduleBlocks);
    return clockMatch || initialScheduleBlocks[3];
  });

  const [currentTaskIntent, setCurrentTaskIntent] = useState(savedData?.currentTaskIntent || 'Material A');
  const [floorItems, setFloorItems] = useState(savedData?.floorItems || initialFloorItems);
  
  // Custom Session Duration (default 25 min = 1500 sec)
  const [selectedFocusDuration, setSelectedFocusDuration] = useState(savedData?.selectedFocusDuration || 25 * 60);

  // Timer State
  const [timeLeft, setTimeLeft] = useState(savedData?.timeLeft ?? (savedData?.selectedFocusDuration || 25 * 60));
  const [isRunning, setIsRunning] = useState(false);
  const [timerMode, setTimerMode] = useState(savedData?.timerMode || 'focus'); // 'focus' | 'break'
  
  // Ambient Sound Engine with multiple noise types
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);
  const [ambientType, setAmbientType] = useState('rain'); // 'rain' | 'waves' | 'brown' | 'pink' | 'white' | 'cafe'

  const [isZenMode, setIsZenMode] = useState(false);
  const [hydrationCountdown, setHydrationCountdown] = useState(HYDRATION_INTERVAL_SECS);
  const [waterGlasses, setWaterGlasses] = useState(savedData?.waterGlasses ?? 0);
  const [thoughtsVault, setThoughtsVault] = useState(savedData?.thoughtsVault || []);

  // Stats
  const [minFocused, setMinFocused] = useState(savedData?.minFocused ?? 0);
  const [pomodorosCompleted, setPomodorosCompleted] = useState(savedData?.pomodorosCompleted ?? 0);
  const [minDrifted, setMinDrifted] = useState(savedData?.minDrifted ?? 0);
  const [driftsLogged, setDriftsLogged] = useState(savedData?.driftsLogged ?? 0);
  
  // User Authentication State
  const [activeUser, setActiveUserState] = useState(() => getActiveUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleUserChanged = (newUser) => {
    setActiveUser(newUser);
    setActiveUserState(newUser);

    const userData = loadScopedUserData(newUser);
    if (userData) {
      if (userData.scheduleBlocks) setScheduleBlocks(userData.scheduleBlocks);
      if (userData.floorItems) setFloorItems(userData.floorItems);
      if (userData.currentTaskIntent) setCurrentTaskIntent(userData.currentTaskIntent);
      if (userData.selectedFocusDuration) setSelectedFocusDuration(userData.selectedFocusDuration);
      if (userData.minFocused !== undefined) setMinFocused(userData.minFocused);
      if (userData.pomodorosCompleted !== undefined) setPomodorosCompleted(userData.pomodorosCompleted);
      if (userData.minDrifted !== undefined) setMinDrifted(userData.minDrifted);
      if (userData.driftsLogged !== undefined) setDriftsLogged(userData.driftsLogged);
      if (userData.waterGlasses !== undefined) setWaterGlasses(userData.waterGlasses);
      if (userData.thoughtsVault) setThoughtsVault(userData.thoughtsVault);
      if (userData.logs) setLogs(userData.logs);
    }
  };

  // Today's Logs
  const [logs, setLogs] = useState(savedData?.logs || []);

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
      if (clockMatch && clockMatch.id !== activeBlock.id && !isRunning) {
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

  // Timer Tick Effect
  useEffect(() => {
    let interval = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
        
        // Track task timer if active
        if (timerMode === 'focus' && activeTaskId) {
          setFloorItems(prev => {
            let triggeredOvertime = false;
            let targetTask = null;
            const nextItems = prev.map(item => {
              if (item.id === activeTaskId) {
                const newElapsed = (item.elapsedSeconds || 0) + 1;
                if (item.estimatedMinutes && newElapsed === item.estimatedMinutes * 60) {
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
              playTaskOvertimeSound();
            }
            return nextItems;
          });
        }
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      if (timerMode === 'focus') {
        playPomodoroCompleteSound();
        const addedMins = Math.round(selectedFocusDuration / 60);
        setMinFocused((prev) => prev + addedMins);
        setPomodorosCompleted((prev) => prev + 1);
        setLogs((prev) => [
          {
            type: 'pomodoro',
            reason: `Completed Pomodoro (${addedMins}m): ${currentTaskIntent || activeBlock.title}`,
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

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, timerMode, selectedFocusDuration, currentTaskIntent, activeBlock, activeTaskId]);

  // Persist App Data
  useEffect(() => {
    const todayStr = getLocalDateString();
    
    saveAppData({
      scheduleBlocks,
      activeBlockId: activeBlock.id,
      currentTaskIntent,
      floorItems,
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
    });

    saveScopedUserData(activeUser, {
      scheduleBlocks,
      activeBlockId: activeBlock.id,
      currentTaskIntent,
      floorItems,
      selectedFocusDuration,
      minFocused,
      pomodorosCompleted,
      minDrifted,
      driftsLogged,
      waterGlasses,
      thoughtsVault,
      logs
    });

    saveDayHistory(todayStr, {
      minFocused,
      pomodorosCompleted,
      minDrifted,
      driftsLogged,
      floorItems,
      logs
    });

    setHistoryData(loadHistoryData());
  }, [
    scheduleBlocks,
    activeBlock,
    currentTaskIntent,
    floorItems,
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
      const activeIdx = prevBlocks.findIndex((b) => b.id === activeBlock.id);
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
    if (activeTaskId === id && isRunning) {
      setIsRunning(false);
    } else {
      setActiveTaskId(id);
      setTimerMode('focus');
      setIsRunning(true);
      const task = floorItems.find(i => i.id === id);
      if (task && task.title !== currentTaskIntent) {
        setCurrentTaskIntent(task.title);
      }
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
    setIsRunning(!isRunning);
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
                vaultCount={thoughtsVault.length}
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
                {/* Gamification: Virtual Tree */}
                {(() => {
                  const currentPomSecs = timerMode === 'focus' ? (selectedFocusDuration - timeLeft) : selectedFocusDuration;
                  const pomProgressPct = isRunning && timerMode === 'focus' 
                    ? Math.min(100, Math.max(0, Math.round((currentPomSecs / selectedFocusDuration) * 100)))
                    : (pomodorosCompleted > 0 ? 100 : 0);

                  return (
                    <div
                      style={{
                        backgroundColor: '#F0FDF4',
                        border: '1.5px solid #86EFAC',
                        borderRadius: '14px',
                        padding: '1rem 1.1rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 4px 12px rgba(22, 163, 74, 0.08)'
                      }}
                      onClick={() => setIsForestModalOpen(true)}
                      title="Click to view your Barren Area & Forest Plot"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ fontSize: '2.4rem', lineHeight: 1 }}>{treeEmoji}</div>
                          <div>
                            <h4 style={{ margin: '0 0 0.15rem 0', color: '#166534', fontSize: '0.95rem', fontWeight: '800' }}>
                              Today's Focus Forest
                            </h4>
                            <p style={{ margin: 0, color: '#15803D', fontSize: '0.82rem', fontWeight: '700' }}>
                              {treeStageText} <span style={{ color: '#166534', fontWeight: '800' }}>(Level {pomodorosCompleted})</span>
                            </p>
                          </div>
                        </div>

                        <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#15803D', backgroundColor: '#FFFFFF', padding: '0.3rem 0.6rem', borderRadius: '6px', border: '1px solid #86EFAC' }}>
                          🌱 View Land
                        </span>
                      </div>

                      {/* Single Line Diagram Progress Bar */}
                      <div style={{ marginTop: '0.4rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', fontWeight: '800', color: '#166534', marginBottom: '0.2rem' }}>
                          <span>GROWTH PROGRESS</span>
                          <span>{pomProgressPct}%</span>
                        </div>
                        <div style={{ width: '100%', height: '7px', backgroundColor: '#DCFCE7', borderRadius: '999px', overflow: 'hidden', border: '1px solid #86EFAC' }}>
                          <div style={{ width: `${Math.max(4, pomProgressPct)}%`, height: '100%', backgroundColor: '#16A34A', borderRadius: '999px', transition: 'width 0.3s ease' }} />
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
                  activeBlockId={activeBlock.id}
                  onSelectBlock={handleSelectBlock}
                  onOpenPlanner={() => setIsPlannerOpen(true)}
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DAILY LOGS ARCHIVE */}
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
        onClose={() => setIsAuthModalOpen(false)}
        activeUser={activeUser}
        onUserChanged={handleUserChanged}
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
    </div>
  );
}
