import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  AppState,
  AppStateStatus,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useTimerStore } from '../store/timerStore';
import { NotificationService } from '../services/notificationService';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

export default function TimerScreen() {
  const router = useRouter();
  const {
    isRunning,
    startTimer,
    stopTimer,
    getTodayFormatted,
    checkDateChange,
    saveData,
  } = useTimerStore();

  const [currentTime, setCurrentTime] = useState(getTodayFormatted());

  // Update time display every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(getTodayFormatted());
      
      // Check if date changed (midnight rollover)
      checkDateChange();
      
      // Update notification if running
      if (isRunning) {
        NotificationService.showTimerNotification(getTodayFormatted());
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  // Handle app state changes (foreground/background)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [isRunning]);

  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (nextAppState === 'active') {
      // App came to foreground
      if (isRunning) {
        await NotificationService.dismissNotification();
      }
    } else if (nextAppState.match(/inactive|background/)) {
      // App went to background
      if (isRunning) {
        await NotificationService.showTimerNotification(getTodayFormatted());
      }
      // Save data when going to background
      await saveData();
    }
  };

  // Keep screen awake when timer is running
  useEffect(() => {
    if (isRunning) {
      activateKeepAwakeAsync();
    } else {
      deactivateKeepAwake();
    }
  }, [isRunning]);

  const handleStart = () => {
    startTimer();
    NotificationService.showTimerNotification(getTodayFormatted());
  };

  const handleStop = () => {
    stopTimer();
    NotificationService.dismissNotification();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Time Tracker</Text>
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => router.push('/history')}
        >
          <Ionicons name="calendar-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.timerContainer}>
          <Text style={styles.label}>Today's Total</Text>
          <Text style={styles.timeDisplay}>{currentTime}</Text>
          <Text style={styles.timeLabel}>HH:MM</Text>
        </View>

        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, isRunning && styles.statusDotActive]} />
          <Text style={styles.statusText}>
            {isRunning ? 'Timer Running' : 'Timer Stopped'}
          </Text>
        </View>

        <View style={styles.controlsContainer}>
          {!isRunning ? (
            <TouchableOpacity
              style={[styles.button, styles.startButton]}
              onPress={handleStart}
              activeOpacity={0.8}
            >
              <Ionicons name="play" size={32} color="#fff" />
              <Text style={styles.buttonText}>Start</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.stopButton]}
              onPress={handleStop}
              activeOpacity={0.8}
            >
              <Ionicons name="stop" size={32} color="#fff" />
              <Text style={styles.buttonText}>Stop</Text>
            </TouchableOpacity>
          )}
        </View>

        {isRunning && (
          <View style={styles.infoContainer}>
            <Ionicons name="information-circle-outline" size={20} color="#888" />
            <Text style={styles.infoText}>
              Timer will continue running in background
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0c0c',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  historyButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  label: {
    fontSize: 18,
    color: '#888',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  timeDisplay: {
    fontSize: 72,
    fontWeight: '700',
    color: '#fff',
    fontVariant: ['tabular-nums'],
  },
  timeLabel: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 48,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#666',
    marginRight: 8,
  },
  statusDotActive: {
    backgroundColor: '#4CAF50',
  },
  statusText: {
    fontSize: 16,
    color: '#888',
  },
  controlsContainer: {
    width: '100%',
    maxWidth: 300,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    borderRadius: 16,
    gap: 12,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#f44336',
  },
  buttonText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 32,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#888',
  },
});