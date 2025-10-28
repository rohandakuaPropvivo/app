import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, startOfDay, differenceInSeconds } from 'date-fns';

export interface TimerSession {
  startTime: number;
  endTime: number | null;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD format
  totalSeconds: number;
  sessions: TimerSession[];
}

export interface TimerState {
  isRunning: boolean;
  currentSessionStart: number | null;
  todayTotal: number; // in seconds
  currentDate: string;
  dailyRecords: Record<string, DailyRecord>;
  
  // Actions
  startTimer: () => void;
  stopTimer: () => void;
  loadData: () => Promise<void>;
  saveData: () => Promise<void>;
  getTodayFormatted: () => string;
  checkDateChange: () => void;
}

const STORAGE_KEY = '@timer_app:data';

export const useTimerStore = create<TimerState>((set, get) => ({
  isRunning: false,
  currentSessionStart: null,
  todayTotal: 0,
  currentDate: format(new Date(), 'yyyy-MM-dd'),
  dailyRecords: {},

  startTimer: () => {
    const now = Date.now();
    const state = get();
    
    // Check if date changed
    get().checkDateChange();
    
    set({
      isRunning: true,
      currentSessionStart: now,
    });
    
    // Save state immediately
    get().saveData();
  },

  stopTimer: () => {
    const state = get();
    if (!state.currentSessionStart) return;
    
    const now = Date.now();
    const sessionDuration = Math.floor((now - state.currentSessionStart) / 1000);
    const newTotal = state.todayTotal + sessionDuration;
    
    // Update daily record
    const currentDate = state.currentDate;
    const existingRecord = state.dailyRecords[currentDate] || {
      date: currentDate,
      totalSeconds: 0,
      sessions: [],
    };
    
    const updatedRecord: DailyRecord = {
      ...existingRecord,
      totalSeconds: newTotal,
      sessions: [
        ...existingRecord.sessions,
        {
          startTime: state.currentSessionStart,
          endTime: now,
        },
      ],
    };
    
    set({
      isRunning: false,
      currentSessionStart: null,
      todayTotal: newTotal,
      dailyRecords: {
        ...state.dailyRecords,
        [currentDate]: updatedRecord,
      },
    });
    
    // Save to storage
    get().saveData();
  },

  loadData: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        const today = format(new Date(), 'yyyy-MM-dd');
        
        // If we were running when app closed, calculate elapsed time
        let todayTotal = parsed.dailyRecords[today]?.totalSeconds || 0;
        let isRunning = parsed.isRunning;
        let currentSessionStart = parsed.currentSessionStart;
        
        if (isRunning && currentSessionStart) {
          // Calculate time elapsed since app was closed
          const now = Date.now();
          const elapsed = Math.floor((now - currentSessionStart) / 1000);
          todayTotal += elapsed;
          
          // Update the session start to now (restart timer)
          currentSessionStart = now;
        }
        
        set({
          isRunning,
          currentSessionStart,
          todayTotal,
          currentDate: today,
          dailyRecords: parsed.dailyRecords || {},
        });
        
        // Save updated state if timer was running
        if (isRunning) {
          get().saveData();
        }
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  },

  saveData: async () => {
    try {
      const state = get();
      const data = {
        isRunning: state.isRunning,
        currentSessionStart: state.currentSessionStart,
        todayTotal: state.todayTotal,
        currentDate: state.currentDate,
        dailyRecords: state.dailyRecords,
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save data:', error);
    }
  },

  getTodayFormatted: () => {
    const state = get();
    let totalSeconds = state.todayTotal;
    
    // If timer is running, add current session time
    if (state.isRunning && state.currentSessionStart) {
      const elapsed = Math.floor((Date.now() - state.currentSessionStart) / 1000);
      totalSeconds += elapsed;
    }
    
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  },

  checkDateChange: () => {
    const state = get();
    const today = format(new Date(), 'yyyy-MM-dd');
    
    if (today !== state.currentDate) {
      // Date changed, save current day's data and reset for new day
      if (state.todayTotal > 0) {
        const currentDate = state.currentDate;
        const existingRecord = state.dailyRecords[currentDate] || {
          date: currentDate,
          totalSeconds: 0,
          sessions: [],
        };
        
        set({
          dailyRecords: {
            ...state.dailyRecords,
            [currentDate]: {
              ...existingRecord,
              totalSeconds: state.todayTotal,
            },
          },
        });
      }
      
      // Reset for new day
      set({
        currentDate: today,
        todayTotal: 0,
        currentSessionStart: state.isRunning ? Date.now() : null,
      });
      
      get().saveData();
    }
  },
}));