import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useTimerStore } from '../store/timerStore';
import { NotificationService } from '../services/notificationService';

export default function RootLayout() {
  const loadData = useTimerStore((state) => state.loadData);

  useEffect(() => {
    // Initialize app
    const init = async () => {
      // Load saved data
      await loadData();
      
      // Initialize notifications
      await NotificationService.initialize();
      
      // Register background task
      await NotificationService.registerBackgroundTask();
    };

    init();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="history" options={{ headerShown: true, title: 'History' }} />
    </Stack>
  );
}