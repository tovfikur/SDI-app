import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { leaveAPI } from '../services/api';

export default function LeaveScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [balances, setBalances] = useState([]);
  const [leaveHistory, setLeaveHistory] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    leaveType: null,
    dateFrom: '',
    dateTo: '',
    reason: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const [balancesResult, historyResult] = await Promise.all([
        leaveAPI.getBalances(),
        leaveAPI.getHistory(),
      ]);

      if (balancesResult.success) {
        setBalances(balancesResult.data || []);
      }

      if (historyResult.success) {
        setLeaveHistory(historyResult.data || []);
      }
    } catch (error) {
      console.error('Load leave data error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyLeave = async () => {
    if (!formData.leaveType || !formData.dateFrom || !formData.dateTo || !formData.reason) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      setSubmitting(true);

      const result = await leaveAPI.apply(
        formData.leaveType,
        formData.dateFrom,
        formData.dateTo,
        formData.reason
      );

      if (result.success) {
        Alert.alert('Success', 'Leave application submitted successfully');
        setModalVisible(false);
        setFormData({ leaveType: null, dateFrom: '', dateTo: '', reason: '' });
        loadData();
      } else {
        Alert.alert('Error', result.error || 'Failed to apply leave');
      }
    } catch (error) {
      console.error('Apply leave error:', error);
      Alert.alert('Error', 'Failed to submit leave application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Leave Management</Text>
        </View>

        {/* Leave Balances */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Leave Balance</Text>
          <View style={styles.balanceGrid}>
            {balances.map((balance, index) => (
              <View key={index} style={styles.balanceCard}>
                <Text style={styles.balanceValue}>
                  {balance.remaining || 0}
                </Text>
                <Text style={styles.balanceLabel}>
                  {balance.leave_type || 'Leave'}
                </Text>
                <Text style={styles.balanceSubtext}>
                  of {balance.total || 0} days
                </Text>
              </View>
            ))}

            {balances.length === 0 && (
              <>
                <View style={styles.balanceCard}>
                  <Text style={styles.balanceValue}>10</Text>
                  <Text style={styles.balanceLabel}>Casual Leave</Text>
                  <Text style={styles.balanceSubtext}>of 12 days</Text>
                </View>
                <View style={styles.balanceCard}>
                  <Text style={styles.balanceValue}>5</Text>
                  <Text style={styles.balanceLabel}>Sick Leave</Text>
                  <Text style={styles.balanceSubtext}>of 7 days</Text>
                </View>
                <View style={styles.balanceCard}>
                  <Text style={styles.balanceValue}>8</Text>
                  <Text style={styles.balanceLabel}>Earned Leave</Text>
                  <Text style={styles.balanceSubtext}>of 10 days</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Apply Leave Button */}
        <TouchableOpacity
          style={styles.applyButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.applyButtonText}>+ Apply for Leave</Text>
        </TouchableOpacity>

        {/* Leave History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Leave History</Text>

          {leaveHistory.length === 0 ? (
            <Text style={styles.emptyText}>No leave history found</Text>
          ) : (
            leaveHistory.map((leave, index) => (
              <View key={index} style={styles.historyCard}>
                <View style={styles.historyHeader}>
                  <Text style={styles.historyType}>{leave.leave_type || 'Leave'}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      styles[`status_${leave.state || 'draft'}`],
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {leave.state || 'Pending'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.historyDates}>
                  {leave.date_from} to {leave.date_to}
                </Text>
                <Text style={styles.historyReason}>{leave.reason || 'N/A'}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Apply Leave Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Apply for Leave</Text>

            <Text style={styles.inputLabel}>Leave Type</Text>
            <View style={styles.leaveTypeButtons}>
              <TouchableOpacity
                style={[
                  styles.leaveTypeButton,
                  formData.leaveType === 'casual' && styles.leaveTypeButtonActive,
                ]}
                onPress={() => setFormData({ ...formData, leaveType: 'casual' })}
              >
                <Text
                  style={[
                    styles.leaveTypeText,
                    formData.leaveType === 'casual' && styles.leaveTypeTextActive,
                  ]}
                >
                  Casual
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.leaveTypeButton,
                  formData.leaveType === 'sick' && styles.leaveTypeButtonActive,
                ]}
                onPress={() => setFormData({ ...formData, leaveType: 'sick' })}
              >
                <Text
                  style={[
                    styles.leaveTypeText,
                    formData.leaveType === 'sick' && styles.leaveTypeTextActive,
                  ]}
                >
                  Sick
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.leaveTypeButton,
                  formData.leaveType === 'earned' && styles.leaveTypeButtonActive,
                ]}
                onPress={() => setFormData({ ...formData, leaveType: 'earned' })}
              >
                <Text
                  style={[
                    styles.leaveTypeText,
                    formData.leaveType === 'earned' && styles.leaveTypeTextActive,
                  ]}
                >
                  Earned
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>From Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-01-01"
              value={formData.dateFrom}
              onChangeText={(text) => setFormData({ ...formData, dateFrom: text })}
            />

            <Text style={styles.inputLabel}>To Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="2024-01-05"
              value={formData.dateTo}
              onChangeText={(text) => setFormData({ ...formData, dateTo: text })}
            />

            <Text style={styles.inputLabel}>Reason</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter reason for leave"
              value={formData.reason}
              onChangeText={(text) => setFormData({ ...formData, reason: text })}
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
                disabled={submitting}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={handleApplyLeave}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitButtonText}>Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 15,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  balanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  balanceCard: {
    width: '31%',
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    margin: '1%',
    alignItems: 'center',
  },
  balanceValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 5,
  },
  balanceLabel: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    marginBottom: 3,
  },
  balanceSubtext: {
    fontSize: 10,
    color: '#999',
  },
  applyButton: {
    backgroundColor: '#4A90E2',
    margin: 20,
    marginTop: 15,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  historyCard: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  status_draft: {
    backgroundColor: '#FFC107',
  },
  status_confirm: {
    backgroundColor: '#4CAF50',
  },
  status_refuse: {
    backgroundColor: '#F44336',
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  historyDates: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  historyReason: {
    fontSize: 13,
    color: '#999',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    padding: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 10,
  },
  leaveTypeButtons: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  leaveTypeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    marginHorizontal: 5,
    alignItems: 'center',
  },
  leaveTypeButtonActive: {
    backgroundColor: '#4A90E2',
  },
  leaveTypeText: {
    fontSize: 14,
    color: '#666',
  },
  leaveTypeTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 10,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#4A90E2',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
