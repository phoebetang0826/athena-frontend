import { api } from '@/src/services/api';
import { Appointment, ChildProfile } from '@/src/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const PROFILE_KEY = '@child_profile';
const ONBOARDING_KEY = '@onboarding_completed';

export default function ProfileScreen() {
  const router = useRouter();
  const [childProfile, setChildProfile] = useState<ChildProfile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfile();
    loadAppointments();
  }, []);

  const loadProfile = async () => {
    try {
      const profileJson = await AsyncStorage.getItem(PROFILE_KEY);
      if (profileJson) {
        const profile = JSON.parse(profileJson);
        setChildProfile(profile);
      } else {
        // Try to load from API
        try {
          const result = await api.profile();
          if (result.profile) {
            setChildProfile(result.profile);
            await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(result.profile));
          }
        } catch (error) {
          console.error('Error loading profile from API:', error);
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadAppointments = async () => {
    try {
      const result = await api.getAppointments();
      setAppointments(result.appointments || []);
    } catch (error) {
      console.error('Error loading appointments:', error);
      // Set empty array on error
      setAppointments([]);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem(PROFILE_KEY);
      await AsyncStorage.removeItem(ONBOARDING_KEY);
      router.replace('/onboarding');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const getAvatarUrl = (seed: string) => {
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>Parent Profile</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* User Info */}
      <View style={styles.userInfoSection}>
        <View style={styles.avatarContainer}>
          <View style={styles.parentAvatarWrapper}>
            <Image
              source={{ uri: getAvatarUrl(childProfile?.parentName || 'Parent') }}
              style={styles.parentAvatar}
              resizeMode="cover"
            />
          </View>
          <View style={styles.childAvatarWrapper}>
            <Image
              source={{ uri: getAvatarUrl(childProfile?.name || 'Child') }}
              style={styles.childAvatar}
              resizeMode="cover"
            />
          </View>
        </View>
        <Text style={styles.parentName}>{childProfile?.parentName || 'Parent Name'}</Text>
        <Text style={styles.email}>{childProfile?.email}</Text>
        <Text style={styles.relationship}>
          {childProfile?.relationship || 'Parent'} to {childProfile?.name || 'Child'}
        </Text>
      </View>

      {/* Child Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryCardHeader}>
          <Text style={styles.summaryCardTitle}>Family Profile</Text>
          <Text style={styles.familyIcon}>👨‍👩‍👦</Text>
        </View>
        <View style={styles.summaryContent}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Child Name</Text>
            <Text style={styles.summaryValue}>{childProfile?.name || 'N/A'}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Age / Gender</Text>
            <Text style={styles.summaryValue}>
              {childProfile?.age || 'N/A'}yrs • {childProfile?.gender || 'N/A'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Diagnosis</Text>
            <Text style={[styles.summaryValue, styles.summaryValueRight]}>
              {childProfile?.diagnosis?.join(', ') || 'N/A'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Support Level</Text>
            <Text style={[styles.summaryValue, styles.severityValue]}>
              {childProfile?.severity || 'N/A'}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.therapiesSection}>
            <Text style={styles.summaryLabel}>Active Therapies</Text>
            <View style={styles.therapiesList}>
              {childProfile?.currentTherapies && childProfile.currentTherapies.length > 0 ? (
                childProfile.currentTherapies.map((therapy) => (
                  <View key={therapy} style={styles.therapyTag}>
                    <Text style={styles.therapyTagText}>{therapy}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noTherapiesText}>None listed</Text>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Appointments */}
      <View style={styles.appointmentsSection}>
        <View style={styles.appointmentsHeader}>
          <Text style={styles.appointmentsTitle}>Scheduled Sessions</Text>
          <View style={styles.appointmentsCount}>
            <Text style={styles.appointmentsCountText}>{appointments.length}</Text>
          </View>
        </View>

        {appointments.length > 0 ? (
          <View style={styles.appointmentsList}>
            {appointments.map((appt) => (
              <View key={appt.id} style={styles.appointmentCard}>
                <Image source={{ uri: appt.expertImg }} style={styles.expertAvatar} resizeMode="cover" />
                <View style={styles.appointmentInfo}>
                  <Text style={styles.expertName} numberOfLines={1}>
                    {appt.expertName}
                  </Text>
                  <Text style={styles.expertRole}>{appt.expertRole}</Text>
                </View>
                <View style={styles.appointmentTime}>
                  <Text style={styles.appointmentDate}>{appt.date}</Text>
                  <Text style={styles.appointmentTimeText}>{appt.time}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.noAppointmentsCard}>
            <Text style={styles.noAppointmentsIcon}>📅</Text>
            <Text style={styles.noAppointmentsText}>No appointments scheduled</Text>
          </View>
        )}
      </View>

      {/* Logout */}
      <View style={styles.logoutSection}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
        <Text style={styles.versionText}>Athena v1.0.4 • Clinical Support</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  contentContainer: {
    paddingBottom: 160,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    paddingTop: 64,
  },
  headerSpacer: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  settingsButton: {
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#FAFAFA',
  },
  settingsIcon: {
    fontSize: 20,
    color: '#6B7280',
  },
  userInfoSection: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 16,
    marginBottom: 40,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  parentAvatarWrapper: {
    width: 128,
    height: 128,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    backgroundColor: '#E5E7EB',
    transform: [{ rotate: '3deg' }],
    overflow: 'hidden',
  },
  parentAvatar: {
    width: '100%',
    height: '100%',
  },
  childAvatarWrapper: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    backgroundColor: '#F3F4F6',
    transform: [{ rotate: '-6deg' }],
    overflow: 'hidden',
  },
  childAvatar: {
    width: '100%',
    height: '100%',
  },
  parentName: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  email: {
    color: '#6B7280',
    fontWeight: '700',
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  relationship: {
    color: '#007AFF',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    fontSize: 10,
  },
  summaryCard: {
    backgroundColor: '#fff',
    padding: 32,
    borderRadius: 44,
    marginHorizontal: 24,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#FAFAFA',
  },
  summaryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  summaryCardTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#111827',
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.4,
  },
  familyIcon: {
    fontSize: 24,
    color: '#007AFF',
  },
  summaryContent: {
    gap: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '900',
    color: '#111827',
  },
  summaryValueRight: {
    textAlign: 'right',
    color: '#007AFF',
    paddingLeft: 16,
    flex: 1,
  },
  severityValue: {
    color: '#FF6B6B',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#FAFAFA',
  },
  therapiesSection: {
    gap: 8,
    paddingTop: 8,
  },
  therapiesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  therapyTag: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 159, 28, 0.1)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 159, 28, 0.1)',
  },
  therapyTagText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FF9F1C',
  },
  noTherapiesText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#D1D5DB',
  },
  appointmentsSection: {
    paddingHorizontal: 24,
    marginBottom: 48,
  },
  appointmentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  appointmentsTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#111827',
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.4,
  },
  appointmentsCount: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  appointmentsCountText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#9CA3AF',
  },
  appointmentsList: {
    gap: 16,
  },
  appointmentCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#FAFAFA',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  expertAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  appointmentInfo: {
    flex: 1,
    minWidth: 0,
  },
  expertName: {
    fontSize: 14,
    fontWeight: '900',
    color: '#111827',
  },
  expertRole: {
    fontSize: 10,
    fontWeight: '700',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 2,
  },
  appointmentTime: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  appointmentDate: {
    fontSize: 12,
    fontWeight: '900',
    color: '#111827',
  },
  appointmentTimeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
    opacity: 0.6,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  noAppointmentsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E5E7EB',
    borderRadius: 32,
    padding: 40,
    alignItems: 'center',
  },
  noAppointmentsIcon: {
    fontSize: 48,
    marginBottom: 8,
    opacity: 0.3,
  },
  noAppointmentsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  logoutSection: {
    paddingHorizontal: 32,
  },
  logoutButton: {
    width: '100%',
    backgroundColor: '#fff',
    paddingVertical: 24,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  logoutIcon: {
    fontSize: 20,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '900',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '900',
    color: '#D1D5DB',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 24,
    opacity: 0.6,
  },
});
