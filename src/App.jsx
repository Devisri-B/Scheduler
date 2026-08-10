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
import SchedulePlannerModal from './components/SchedulePlannerModal';

import DailyLogsArchive from './components/DailyLogsArchive';
import MonthlyAnalytics from './components/MonthlyAnalytics';

import { initialFloorItems, initialScheduleBlocks, loadAppData, saveAppData } from './utils/storage';
import { loadHistoryData, saveDayHistory, calculateStreak } from './utils/historyStorage';
import { playTimerCompleteSound, playDriftSound, startAmbientSound, stopAmbientSound } from './utils/audio';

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
  
  // Today's Logs
  const [logs, setLogs] = useState(savedData?.logs || []);

  // Modal States
  const [isDriftModalOpen, setIsDriftModalOpen] = useState(false);
  const [isIntentionalBreakOpen, setIsIntentionalBreakOpen] = useState(false);
  const [isThoughtVaultOpen, setIsThoughtVaultOpen] = useState(false);
  const [isHydrationAlertOpen, setIsHydrationAlertOpen] = useState(false);
  const [isOvertimeOpen, setIsOvertimeOpen] = useState(false);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);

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

  // Hydration Alert Interval Effect
  useEffect(() => {
    const timer = setInterval(() => {
      setHydrationCountdown((prev) => {
        if (prev <= 1) {
          setIsHydrationAlertOpen(true);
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
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      playTimerCompleteSound();
      if (timerMode === 'focus') {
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
        setTimerMode('focus');
        setTimeLeft(selectedFocusDuration);
      }
      setIsRunning(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, timerMode, selectedFocusDuration, currentTaskIntent, activeBlock]);

  // Persist App Data
  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    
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
  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleSkipBreak = () => {
    setIsRunning(false);
    setTimerMode('focus');
    setTimeLeft(selectedFocusDuration);
  };

  const handleToggleFloorItem = (id) => {
    setFloorItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const nextState = !item.completed;
          if (nextState) {
            setLogs((l) => [
              {
                type: 'task',
                reason: `Completed Floor task: ${item.title}`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              },
              ...l
            ]);
          }
          return { ...item, completed: nextState };
        }
        return item;
      })
    );
  };

  const handleAddFloorItem = (newItem) => {
    setFloorItems((prev) => [...prev, newItem]);
  };

  const handleDeleteFloorItem = (id) => {
    setFloorItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetFloor = () => {
    setFloorItems(initialFloorItems);
  };

  const handleLogDrift = (driftObj) => {
    playDriftSound();
    const addedDriftMins = driftObj.driftMinutes || 1;
    setDriftsLogged((prev) => prev + 1);
    setMinDrifted((prev) => prev + addedDriftMins);
    setLogs((prev) => [driftObj, ...prev]);

    const vaultText = driftObj.note ? driftObj.note : driftObj.reason;
    if (vaultText) {
      setThoughtsVault((prev) => [
        {
          text: vaultText,
          reason: driftObj.reason,
          note: driftObj.note,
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

  return (
    <div className={`app-container ${isZenMode ? 'zen-mode-active' : ''}`}>
      <main className="app-content">
        {/* Navigation Header */}
        {!isZenMode && (
          <NavigationHeader
            activeTab={activeTab}
            onSelectTab={(tab) => setActiveTab(tab)}
            streakCount={streakInfo.currentStreak}
          />
        )}

        {/* TAB 1: FOCUS TODAY */}
        {activeTab === 'focus' && (
          <>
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
              onOpenDriftModal={() => setIsDriftModalOpen(true)}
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
                  onDeleteItem={handleDeleteFloorItem}
                  onResetFloor={handleResetFloor}
                />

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

                <TodayLogCard
                  logs={logs}
                  onClearToday={handleClearToday}
                />

                <ScheduleCard
                  scheduleBlocks={scheduleBlocks}
                  activeBlockId={activeBlock.id}
                  onSelectBlock={handleSelectBlock}
                  onOpenPlanner={() => setIsPlannerOpen(true)}
                />
              </>
            )}
          </>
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

      <SchedulePlannerModal
        isOpen={isPlannerOpen}
        onClose={() => setIsPlannerOpen(false)}
        scheduleBlocks={scheduleBlocks}
        onSaveSchedule={(newBlocks) => setScheduleBlocks(newBlocks)}
      />
    </div>
  );
}
