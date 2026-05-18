import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';
import { attendanceAPI, employeeAPI } from '../services/api';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [employeeData, setEmployeeData] = useState(null);
  const [attendanceStats, setAttendanceStats] = useState({
    totalHours: 0,
    overtime: 0,
    presentDays: 0,
  });
  const [monthlyCalendar, setMonthlyCalendar] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Get attendance status
      const statusResult = await attendanceAPI.getStatus();
      if (statusResult.success) {
        setIsCheckedIn(statusResult.data?.checked_in || false);
      }

      // Get employee data
      const employeeResult = await employeeAPI.getMe();
      if (employeeResult.success) {
        setEmployeeData(employeeResult.data);
      }

      // Get monthly summary
      const now = new Date();
      const summaryResult = await attendanceAPI.getMonthlySummary(
        now.getFullYear(),
        now.getMonth() + 1
      );

      if (summaryResult.success) {
        const summary = summaryResult.data;
        setAttendanceStats({
          totalHours: summary.total_hours || 0,
          overtime: summary.overtime || 0,
          presentDays: summary.present_days || 0,
        });
        setMonthlyCalendar(summary.calendar || []);
      }
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleClockInOut = async () => {
    try {
      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Location permission is required to clock in/out for attendance tracking.'
        );
        return;
      }

      setLoading(true);

      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = location.coords;

      // Perform clock in/out
      const actionType = isCheckedIn ? 'check_out' : 'check_in';
      const result = await attendanceAPI.clockInOut(latitude, longitude, actionType);

      if (result.success) {
        setIsCheckedIn(!isCheckedIn);
        Alert.alert(
          'Success',
          `Successfully ${isCheckedIn ? 'checked out' : 'checked in'}!`
        );
        loadData(); // Reload data to update stats
      } else {
        Alert.alert('Error', result.error || 'Failed to update attendance');
      }
    } catch (error) {
      console.error('Clock in/out error:', error);
      Alert.alert('Error', 'Failed to get location. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderCalendar = () => {
    const daysInMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth() + 1,
      0
    ).getDate();

    const days = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const dayData = monthlyCalendar.find((d) => d.day === i);
      const status = dayData?.status || 'none';

      days.push(
        <View key={i} style={styles.calendarDay}>
          <Text style={styles.calendarDayNumber}>{i}</Text>
          <View style={[styles.calendarDayStatus, styles[`status_${status}`]]}>
            <Text style={styles.calendarDayStatusText}>
              {status === 'present' ? '✓' : status === 'absent' ? '✗' : ''}
            </Text>
          </View>
        </View>
      );
    }

    return days;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.userName}>{employeeData?.name || user?.name || 'User'}</Text>
          <Text style={styles.userRole}>{employeeData?.job_title || 'Employee'}</Text>
        </View>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('Menu')}
        >
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>
      </View>

      {/* Clock In/Out Section */}
      <View style={styles.clockSection}>
        <View style={styles.clockCircle}>
          <Text style={styles.clockTime}>
            {new Date().toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          <Text style={styles.clockStatus}>
            {isCheckedIn ? 'Checked In' : 'Not Checked In'}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.clockButton,
            isCheckedIn ? styles.clockButtonOut : styles.clockButtonIn,
          ]}
          onPress={handleClockInOut}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.clockButtonText}>
              {isCheckedIn ? 'Clock Out' : 'Clock In'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Stats Section */}
      <View style={styles.statsSection}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{attendanceStats.totalHours.toFixed(1)}h</Text>
          <Text style={styles.statLabel}>Total Hours</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{attendanceStats.overtime.toFixed(1)}h</Text>
          <Text style={styles.statLabel}>Overtime</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{attendanceStats.presentDays}</Text>
          <Text style={styles.statLabel}>Present Days</Text>
        </View>
      </View>

      {/* Monthly Calendar */}
      <View style={styles.calendarSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Monthly Attendance</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Attendance')}>
            <Text style={styles.sectionLink}>View All</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.calendarGrid}>{renderCalendar()}</View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Leave')}
          >
            <Text style={styles.actionIcon}>🏖️</Text>
            <Text style={styles.actionLabel}>Apply Leave</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Timesheet')}
          >
            <Text style={styles.actionIcon}>⏱️</Text>
            <Text style={styles.actionLabel}>Timesheet</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Attendance')}
          >
            <Text style={styles.actionIcon}>📅</Text>
            <Text style={styles.actionLabel}>Attendance</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Projects')}
          >
            <Text style={styles.actionIcon}>📁</Text>
            <Text style={styles.actionLabel}>Projects</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#4A90E2',
    padding: 20,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 5,
  },
  userRole: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
    marginTop: 2,
  },
  menuButton: {
    padding: 10,
  },
  menuIcon: {
    fontSize: 24,
    color: '#fff',
  },
  clockSection: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 15,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  clockCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  clockTime: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  clockStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  clockButton: {
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    minWidth: 150,
    alignItems: 'center',
  },
  clockButtonIn: {
    backgroundColor: '#4CAF50',
  },
  clockButtonOut: {
    backgroundColor: '#FF5722',
  },
  clockButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsSection: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginHorizontal: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  calendarSection: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionLink: {
    fontSize: 14,
    color: '#4A90E2',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: '14.28%',
    aspectRatio: 1,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayNumber: {
    fontSize: 10,
    color: '#333',
    marginBottom: 2,
  },
  calendarDayStatus: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  status_present: {
    backgroundColor: '#4CAF50',
  },
  status_absent: {
    backgroundColor: '#FF5722',
  },
  status_none: {
    backgroundColor: '#e0e0e0',
  },
  calendarDayStatusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  quickActions: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    margin: '1%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  actionLabel: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
});
