# 📱 Time Tracker App - Project Structure

## App Overview

A cross-platform mobile time tracking app that runs on iOS and Android, featuring background tracking, persistent notifications, and historical data storage.

## Project Structure

```
/app/frontend/
├── app/
│   ├── _layout.tsx          # Root layout with navigation setup
│   ├── index.tsx            # Main timer screen
│   └── history.tsx          # History screen with weekly/monthly summaries
├── store/
│   └── timerStore.ts        # Zustand state management
├── services/
│   └── notificationService.ts   # Notification and background task management
├── app.json                 # Expo app configuration
├── package.json            # Dependencies
└── tsconfig.json           # TypeScript configuration
```

## Key Files Explained

### `/app/frontend/app/index.tsx` - Main Timer Screen
- Start/Stop buttons for timer control
- Real-time display of today's accumulated time (HH:MM)
- Status indicator (running/stopped)
- Navigation to history screen
- Background timer continuation message
- Handles app state changes (foreground/background)

### `/app/frontend/app/history.tsx` - History Screen
- All-time total at the top
- Monthly grouping (e.g., "October 2025")
- Weekly summaries (e.g., "Oct 27 - Nov 2")
- Individual daily entries with times
- Empty state for new users
- Scrollable list of historical data

### `/app/frontend/store/timerStore.ts` - State Management
- Timer state (running/stopped)
- Current session tracking
- Daily accumulated time
- Historical records storage
- AsyncStorage persistence
- Date change detection (midnight rollover)
- Session management (start/stop)

### `/app/frontend/services/notificationService.ts` - Notifications
- Persistent notification setup
- Background task registration
- Notification updates every minute
- Platform-specific handling (Android/iOS)
- Permission management

### `/app/frontend/app/_layout.tsx` - Navigation Setup
- Root layout component
- Data loading on app startup
- Notification initialization
- Background task registration
- Screen configuration

### `/app/frontend/app.json` - App Configuration
```json
{
  "name": "Time Tracker",
  "permissions": [
    "POST_NOTIFICATIONS",
    "RECEIVE_BOOT_COMPLETED",
    "FOREGROUND_SERVICE",
    "WAKE_LOCK"
  ],
  "plugins": [
    "expo-router",
    "expo-notifications"
  ]
}
```

## Dependencies

### Core
- `expo` - Expo framework
- `expo-router` - File-based navigation
- `react-native` - Core React Native

### State Management
- `zustand` - Lightweight state management

### Storage
- `@react-native-async-storage/async-storage` - Local data persistence

### Notifications & Background
- `expo-notifications` - Push notifications
- `expo-task-manager` - Background task management
- `expo-background-fetch` - Background updates

### Utilities
- `date-fns` - Date manipulation and formatting
- `@expo/vector-icons` - Icon library

## Data Structure

### Timer State
```typescript
{
  isRunning: boolean,
  currentSessionStart: number | null,  // timestamp
  todayTotal: number,                  // seconds
  currentDate: string,                 // "YYYY-MM-DD"
  dailyRecords: {
    "2025-10-28": {
      date: "2025-10-28",
      totalSeconds: 3600,
      sessions: [
        {
          startTime: 1698508800000,
          endTime: 1698512400000
        }
      ]
    }
  }
}
```

### Daily Record
```typescript
{
  date: "YYYY-MM-DD",
  totalSeconds: number,
  sessions: [
    {
      startTime: timestamp,
      endTime: timestamp | null
    }
  ]
}
```

## Features Implemented

### ✅ Timer Functionality
- Start/Stop controls
- Real-time display updates (every second)
- Accumulates time across multiple sessions per day
- Persists across app restarts
- Continues in background

### ✅ Background Tracking
- Timer runs when app is closed
- Calculates elapsed time on app reopen
- Handles system reboots (Android)
- Background task updates notification

### ✅ Notifications
- Non-dismissable on Android
- Shows today's total time
- Updates every minute while running
- Dismisses when timer stops
- Platform-specific implementation

### ✅ Data Storage
- Local storage using AsyncStorage
- Daily records stored permanently
- Automatic midnight rollover
- Session tracking for each day

### ✅ History View
- All-time total
- Monthly grouping
- Weekly summaries
- Daily time entries
- Formatted time display (Xh Ym)

### ✅ UI/UX
- Dark theme (#0c0c0c)
- Large readable time display
- Visual status indicators
- Smooth transitions
- Native feel
- Safe area handling

## Platform Support

### Android ✅
- Full notification support
- Background tracking
- Non-dismissable notifications
- Boot completion receiver
- Foreground service

### iOS ✅
- Timer functionality
- Notifications (limited)
- Background tracking (limited)
- App state handling

### Web ⚠️
- UI preview only
- Limited background support
- No notifications
- Good for development

## Testing

### Development Testing
- Use Expo Go app on mobile device
- Scan QR code from tunnel
- Test background behavior
- Verify notification persistence

### Production Testing
- Build APK using EAS Build
- Install on Android devices
- Test all features thoroughly
- Verify data persistence

## Important Notes

### Limitations in Expo Go
- Push notifications limited in SDK 53+
- Background fetch deprecated
- Build APK for full functionality

### Platform Differences
- iOS has stricter background limits
- Android supports true foreground services
- Web is for preview only

### Data Privacy
- All data stored locally on device
- No cloud sync
- No backend required
- User data stays on their device

## Future Enhancements (Not Implemented)

- Cloud backup/sync
- Multiple timer categories
- Export data (CSV/JSON)
- Charts and analytics
- Dark/light theme toggle
- Customizable notification sound
- Widget support
- Apple Watch support

## Build Information

### For APK Build
See: `/app/BUILD_APK_GUIDE.md`

### Quick Start
See: `/app/QUICK_START.md`

---

**App Status**: ✅ Fully functional and ready for production build
**Last Updated**: October 2025
**Version**: 1.0.0
