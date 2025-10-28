import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useTimerStore, DailyRecord } from '../store/timerStore';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, parseISO } from 'date-fns';

interface WeeklySummary {
  week: string;
  totalSeconds: number;
  days: DailyRecord[];
}

interface MonthlySummary {
  month: string;
  totalSeconds: number;
  weeks: WeeklySummary[];
}

export default function HistoryScreen() {
  const { dailyRecords, todayTotal, currentDate } = useTimerStore();

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const formatTimeShort = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  // Organize data by month and week
  const organizedData = useMemo(() => {
    const allRecords = { ...dailyRecords };
    
    // Add today's data if it has time
    if (todayTotal > 0 && !allRecords[currentDate]) {
      allRecords[currentDate] = {
        date: currentDate,
        totalSeconds: todayTotal,
        sessions: [],
      };
    }

    const recordsArray = Object.values(allRecords).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    const monthlyMap = new Map<string, MonthlySummary>();

    recordsArray.forEach((record) => {
      const date = parseISO(record.date);
      const monthKey = format(date, 'yyyy-MM');
      const weekStart = startOfWeek(date, { weekStartsOn: 1 });
      const weekKey = format(weekStart, 'yyyy-MM-dd');

      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, {
          month: format(date, 'MMMM yyyy'),
          totalSeconds: 0,
          weeks: [],
        });
      }

      const monthlySummary = monthlyMap.get(monthKey)!;
      monthlySummary.totalSeconds += record.totalSeconds;

      let weeklySummary = monthlySummary.weeks.find((w) => w.week === weekKey);
      if (!weeklySummary) {
        const weekEnd = endOfWeek(date, { weekStartsOn: 1 });
        weeklySummary = {
          week: `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d')}`,
          totalSeconds: 0,
          days: [],
        };
        monthlySummary.weeks.push(weeklySummary);
      }

      weeklySummary.totalSeconds += record.totalSeconds;
      weeklySummary.days.push(record);
    });

    return Array.from(monthlyMap.values());
  }, [dailyRecords, todayTotal, currentDate]);

  const totalAllTime = useMemo(() => {
    return Object.values(dailyRecords).reduce(
      (sum, record) => sum + record.totalSeconds,
      todayTotal
    );
  }, [dailyRecords, todayTotal]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      <ScrollView style={styles.scrollView}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>All Time Total</Text>
          <Text style={styles.summaryValue}>{formatTime(totalAllTime)}</Text>
        </View>

        {organizedData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No history yet</Text>
            <Text style={styles.emptySubtext}>
              Start tracking time to see your history here
            </Text>
          </View>
        ) : (
          organizedData.map((monthData, monthIndex) => (
            <View key={monthIndex} style={styles.monthContainer}>
              <View style={styles.monthHeader}>
                <Text style={styles.monthTitle}>{monthData.month}</Text>
                <Text style={styles.monthTotal}>
                  {formatTime(monthData.totalSeconds)}
                </Text>
              </View>

              {monthData.weeks.map((weekData, weekIndex) => (
                <View key={weekIndex} style={styles.weekContainer}>
                  <View style={styles.weekHeader}>
                    <Text style={styles.weekTitle}>{weekData.week}</Text>
                    <Text style={styles.weekTotal}>
                      {formatTime(weekData.totalSeconds)}
                    </Text>
                  </View>

                  {weekData.days.map((day, dayIndex) => (
                    <View key={dayIndex} style={styles.dayRow}>
                      <Text style={styles.dayDate}>
                        {format(parseISO(day.date), 'EEE, MMM d')}
                      </Text>
                      <Text style={styles.dayTime}>
                        {formatTimeShort(day.totalSeconds)}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          ))
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0c0c',
  },
  scrollView: {
    flex: 1,
  },
  summaryCard: {
    margin: 16,
    padding: 24,
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#888',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  summaryValue: {
    fontSize: 36,
    fontWeight: '700',
    color: '#4CAF50',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#444',
    textAlign: 'center',
  },
  monthContainer: {
    marginBottom: 24,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1a1a1a',
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  monthTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  weekContainer: {
    marginTop: 8,
    marginHorizontal: 16,
    backgroundColor: '#161616',
    borderRadius: 12,
    overflow: 'hidden',
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1e1e1e',
  },
  weekTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#bbb',
  },
  weekTotal: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1e1e1e',
  },
  dayDate: {
    fontSize: 14,
    color: '#aaa',
  },
  dayTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    fontVariant: ['tabular-nums'],
  },
  bottomPadding: {
    height: 32,
  },
});