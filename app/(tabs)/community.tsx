import { api } from '@/src/services/api';
import { Group, Parent } from '@/src/types';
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

type CommunitySubView = 'main' | 'parents' | 'groups' | 'parentProfile';

export default function CommunityScreen() {
  const [view, setView] = useState<CommunitySubView>('main');
  const [selectedParent, setSelectedParent] = useState<Parent | null>(null);
  const [parents, setParents] = useState<Parent[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const [parentsResult, groupsResult] = await Promise.all([
        api.getNearbyParents('Brooklyn, NY').catch(() => ({ parents: [] })),
        api.getGroups().catch(() => ({ groups: [] })),
      ]);
      setParents(parentsResult.parents || getMockParents());
      setGroups(groupsResult.groups || getMockGroups());
    } catch (error) {
      console.error('Error loading community data:', error);
      // Fallback to mock data
      setParents(getMockParents());
      setGroups(getMockGroups());
    } finally {
      setIsLoading(false);
    }
  };

  const getMockParents = (): Parent[] => [
    {
      id: 'p1',
      name: 'Emily Rivera',
      child: 'Maya (6)',
      distance: '0.4 miles',
      bio: 'Looking for playdates and sharing sensory-friendly tips!',
      img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&h=200&auto=format&fit=crop',
      interests: ['Sensory', 'Art'],
    },
    {
      id: 'p2',
      name: 'Marcus Chen',
      child: 'Leo (4)',
      distance: '0.8 miles',
      bio: 'Early intervention advocate. Loves swimming and music.',
      img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&h=200&auto=format&fit=crop',
      interests: ['Music', 'Swimming'],
    },
    {
      id: 'p3',
      name: 'Sarah Jenkins',
      child: 'Toby (8)',
      distance: '1.2 miles',
      bio: 'Navigating the IEP world together.',
      img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&h=200&auto=format&fit=crop',
      interests: ['IEP', 'Hiking'],
    },
    {
      id: 'p4',
      name: 'David Smith',
      child: 'Ben (5)',
      distance: '1.5 miles',
      bio: 'Father of a non-verbal superhero.',
      img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&h=200&auto=format&fit=crop',
      interests: ['Tech', 'Visuals'],
    },
  ];

  const getMockGroups = (): Group[] => [
    {
      id: 'g1',
      name: 'Brooklyn ASD Moms',
      lastMsg: 'Does anyone have a good OT recommendation?',
      time: '10:45 AM',
      unread: 3,
      img: 'https://images.unsplash.com/photo-1510520434124-5bc7e642b61d?q=80&w=200&h=200&auto=format&fit=crop',
    },
    {
      id: 'g2',
      name: 'Sensory Play Ideas',
      lastMsg: 'Sarah shared a new water play video.',
      time: 'Yesterday',
      unread: 0,
      img: 'https://images.unsplash.com/photo-1536640712247-21217ec2df1c?q=80&w=200&h=200&auto=format&fit=crop',
    },
    {
      id: 'g3',
      name: 'Advocacy & IEP Help',
      lastMsg: 'Meeting at the library on Friday.',
      time: 'Monday',
      unread: 0,
      img: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=200&h=200&auto=format&fit=crop',
    },
    {
      id: 'g4',
      name: 'Weekend Meetups',
      lastMsg: 'The park was too crowded today.',
      time: 'Oct 12',
      unread: 12,
      img: 'https://images.unsplash.com/photo-1476703993599-0035a21b17a9?q=80&w=200&h=200&auto=format&fit=crop',
    },
  ];

  const renderHeader = (title: string, showBack = true) => (
    <View style={styles.header}>
      {showBack && (
        <TouchableOpacity style={styles.backButton} onPress={() => setView('main')}>
          <Text style={styles.backButtonIcon}>←</Text>
        </TouchableOpacity>
      )}
      <Text style={styles.headerTitle}>{title}</Text>
    </View>
  );

  if (isLoading && view === 'main') {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (view === 'parents') {
    return (
      <View style={styles.container}>
        {renderHeader('Nearby Parents')}
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerTitle}>42 Parents nearby in Brooklyn, NY</Text>
            <Text style={styles.infoBannerSubtitle}>
              Connect to share experiences and playdates.
            </Text>
          </View>
          {parents.map((parent) => (
            <TouchableOpacity
              key={parent.id}
              style={styles.parentCard}
              onPress={() => {
                setSelectedParent(parent);
                setView('parentProfile');
              }}>
              <Image source={{ uri: parent.img }} style={styles.parentAvatar} />
              <View style={styles.parentCardContent}>
                <View style={styles.parentCardHeader}>
                  <Text style={styles.parentCardName}>{parent.name}</Text>
                  <View style={styles.distanceBadge}>
                    <Text style={styles.distanceBadgeText}>{parent.distance}</Text>
                  </View>
                </View>
                <Text style={styles.parentCardChild}>Parent to {parent.child}</Text>
                <Text style={styles.parentCardBio} numberOfLines={1}>
                  "{parent.bio}"
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }

  if (view === 'parentProfile' && selectedParent) {
    return (
      <View style={styles.container}>
        {renderHeader(selectedParent.name)}
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.profileHeader}>
            <Image
              source={{ uri: selectedParent.img }}
              style={styles.profileAvatar}
            />
            <Text style={styles.profileName}>{selectedParent.name}</Text>
            <Text style={styles.profileBadge}>Verified Local Parent</Text>

            <View style={styles.profileActions}>
              <TouchableOpacity style={styles.messageButton}>
                <Text style={styles.messageButtonIcon}>💬</Text>
                <Text style={styles.messageButtonText}>Message</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.favoriteButton}>
                <Text style={styles.favoriteIcon}>❤️</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.profileSections}>
            <View style={styles.profileSection}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIndicator} />
                <Text style={styles.sectionTitle}>Our Journey</Text>
              </View>
              <View style={styles.sectionCard}>
                <Text style={styles.sectionCardText}>
                  "{selectedParent.bio} My child, {selectedParent.child}, is my superhero. We
                  are currently focusing on {selectedParent.interests[0]?.toLowerCase() || 'skills'} skills."
                </Text>
              </View>
            </View>

            <View style={styles.profileSection}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIndicator, styles.sectionIndicatorOrange]} />
                <Text style={styles.sectionTitle}>Interests</Text>
              </View>
              <View style={styles.interestsContainer}>
                {selectedParent.interests.map((tag) => (
                  <View key={tag} style={styles.interestTag}>
                    <Text style={styles.interestTagText}>#{tag}</Text>
                  </View>
                ))}
                <TouchableOpacity style={styles.addTagButton}>
                  <Text style={styles.addTagText}>+ Add Tag</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (view === 'groups') {
    return (
      <View style={styles.container}>
        <View style={styles.groupsHeader}>
          <TouchableOpacity style={styles.groupsBackButton} onPress={() => setView('main')}>
            <Text style={styles.groupsBackIcon}>←</Text>
            <Text style={styles.groupsBackText}>Community</Text>
          </TouchableOpacity>
          <View style={styles.groupsHeaderActions}>
            <TouchableOpacity>
              <Text style={styles.groupsHeaderIcon}>🔍</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.groupsHeaderIcon}>⋯</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.groupsTitleContainer}>
          <Text style={styles.groupsTitle}>Groups</Text>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {groups.map((group) => (
            <TouchableOpacity key={group.id} style={styles.groupCard}>
              <View style={styles.groupCardLeft}>
                <Image source={{ uri: group.img }} style={styles.groupAvatar} />
                {group.unread > 0 && <View style={styles.unreadIndicator} />}
              </View>
              <View style={styles.groupCardContent}>
                <View style={styles.groupCardHeader}>
                  <Text style={styles.groupCardName} numberOfLines={1}>
                    {group.name}
                  </Text>
                  <Text
                    style={[
                      styles.groupCardTime,
                      group.unread > 0 && styles.groupCardTimeActive,
                    ]}>
                    {group.time}
                  </Text>
                </View>
                <View style={styles.groupCardFooter}>
                  <Text style={styles.groupCardMessage} numberOfLines={1}>
                    {group.lastMsg}
                  </Text>
                  {group.unread > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadBadgeText}>{group.unread}</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}

          <View style={styles.browseGroupsSection}>
            <Text style={styles.browseGroupsLabel}>Public Groups</Text>
            <TouchableOpacity style={styles.browseGroupsButton}>
              <Text style={styles.browseGroupsIcon}>👥</Text>
              <Text style={styles.browseGroupsText}>Browse Discussion Hubs</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.mainHeader}>
        <Text style={styles.mainHeaderLabel}>Connect</Text>
        <View style={styles.mainHeaderTop}>
          <Text style={styles.mainHeaderTitle}>Brooklyn, NY</Text>
          <View style={styles.mainHeaderActions}>
            <TouchableOpacity style={styles.headerActionButton}>
              <Text style={styles.headerActionIcon}>🔍</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionButton}>
              <Text style={styles.headerActionIcon}>🔔</Text>
              <View style={styles.notificationDot} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
          contentContainerStyle={styles.categoriesContent}>
          {['Sensory', 'IEP Help', 'Advocacy', 'Moms', 'Dads'].map((item, i) => (
            <View key={item} style={styles.categoryItem}>
              <TouchableOpacity
                style={[
                  styles.categoryIcon,
                  i === 0 && styles.categoryIconActive,
                ]}>
                <Text style={styles.categoryIconText}>
                  {['🧘', '📚', '📢', '👩', '👨'][i]}
                </Text>
              </TouchableOpacity>
              <Text style={styles.categoryLabel}>{item}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Explore Support</Text>
              <Text style={styles.sectionSubtitle}>Join the village that understands.</Text>
            </View>
          </View>

          <View style={styles.exploreCards}>
            <TouchableOpacity
              style={styles.exploreCard}
              onPress={() => setView('parents')}>
              <View style={styles.exploreCardBackground} />
              <View style={styles.exploreCardIcon}>
                <Text style={styles.exploreCardIconText}>👤</Text>
              </View>
              <View style={styles.exploreCardContent}>
                <Text style={styles.exploreCardTitle}>Nearby Parents</Text>
                <Text style={styles.exploreCardSubtitle}>42 Families in your area</Text>
              </View>
              <View style={styles.exploreCardArrow}>
                <Text style={styles.exploreCardArrowIcon}>→</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.exploreCard}
              onPress={() => setView('groups')}>
              <View style={[styles.exploreCardBackground, styles.exploreCardBackgroundOrange]} />
              <View style={[styles.exploreCardIcon, styles.exploreCardIconOrange]}>
                <Text style={styles.exploreCardIconText}>💬</Text>
              </View>
              <View style={styles.exploreCardContent}>
                <Text style={styles.exploreCardTitle}>Groups & Chats</Text>
                <Text style={styles.exploreCardSubtitle}>Topic-based support</Text>
              </View>
              <View style={[styles.exploreCardArrow, styles.exploreCardArrowOrange]}>
                <Text style={styles.exploreCardArrowIcon}>→</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.activityHeader}>
            <Text style={styles.activityHeaderIcon}>📜</Text>
            <Text style={styles.activityHeaderTitle}>Recent Local activity</Text>
          </View>
          <View style={styles.activityCard}>
            <TouchableOpacity style={styles.activityItem}>
              <View style={styles.activityAvatar}>
                <Text style={styles.activityAvatarText}>SJ</Text>
              </View>
              <View style={styles.activityContent}>
                <View style={styles.activityHeaderRow}>
                  <Text style={styles.activityName}>Sarah Jenkins</Text>
                  <Text style={styles.activityTime}>2m ago</Text>
                </View>
                <Text style={styles.activityMessage} numberOfLines={1}>
                  "Anyone heading to the Prospect Park playground tomorrow?"
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 24,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  backButton: {
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  backButtonIcon: {
    fontSize: 20,
    color: '#111827',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 128,
    gap: 16,
  },
  infoBanner: {
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
  },
  infoBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 4,
  },
  infoBannerSubtitle: {
    fontSize: 11,
    color: '#007AFF',
    opacity: 0.8,
    fontWeight: '500',
  },
  parentCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 24,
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
  parentAvatar: {
    width: 64,
    height: 64,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: '#fff',
  },
  parentCardContent: {
    flex: 1,
    minWidth: 0,
  },
  parentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  parentCardName: {
    fontWeight: '800',
    fontSize: 18,
    color: '#111827',
  },
  distanceBadge: {
    backgroundColor: '#FF9F1C',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  distanceBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#fff',
    textTransform: 'uppercase',
  },
  parentCardChild: {
    fontSize: 12,
    color: '#FF9F1C',
    fontWeight: '700',
    marginBottom: 4,
  },
  parentCardBio: {
    fontSize: 11,
    color: '#6B7280',
    opacity: 0.8,
  },
  profileHeader: {
    alignItems: 'center',
    marginTop: 16,
  },
  profileAvatar: {
    width: 128,
    height: 128,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    borderWidth: 4,
    borderColor: '#fff',
    marginBottom: 24,
    transform: [{ rotate: '-1deg' }],
  },
  profileName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },
  profileBadge: {
    color: '#007AFF',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 3,
    fontSize: 10,
    marginBottom: 40,
  },
  profileActions: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 40,
    width: '100%',
    justifyContent: 'center',
  },
  messageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FF9F1C',
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#FF9F1C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  messageButtonIcon: {
    fontSize: 18,
  },
  messageButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  favoriteButton: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteIcon: {
    fontSize: 20,
  },
  profileSections: {
    gap: 32,
  },
  profileSection: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionIndicator: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#007AFF',
  },
  sectionIndicatorOrange: {
    backgroundColor: '#FF9F1C',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 3,
    color: '#9CA3AF',
  },
  sectionCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#FAFAFA',
  },
  sectionCardText: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestTag: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  interestTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
  },
  addTagButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.2)',
  },
  addTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#007AFF',
  },
  groupsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#FAFAFA',
  },
  groupsBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
    marginLeft: -8,
  },
  groupsBackIcon: {
    fontSize: 20,
    color: '#007AFF',
    fontWeight: '700',
  },
  groupsBackText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '700',
  },
  groupsHeaderActions: {
    flexDirection: 'row',
    gap: 16,
  },
  groupsHeaderIcon: {
    fontSize: 20,
    color: '#007AFF',
  },
  groupsTitleContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#fff',
  },
  groupsTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
  },
  groupCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  groupCardLeft: {
    position: 'relative',
  },
  groupAvatar: {
    width: 56,
    height: 56,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 2,
    borderColor: '#FAFAFA',
  },
  unreadIndicator: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: '#007AFF',
    borderWidth: 2,
    borderColor: '#fff',
  },
  groupCardContent: {
    flex: 1,
    minWidth: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 16,
  },
  groupCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  groupCardName: {
    fontWeight: '800',
    fontSize: 16,
    color: '#111827',
  },
  groupCardTime: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CA3AF',
  },
  groupCardTimeActive: {
    color: '#007AFF',
  },
  groupCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  groupCardMessage: {
    fontSize: 12,
    color: '#6B7280',
    opacity: 0.8,
    fontWeight: '500',
    flex: 1,
    marginRight: 16,
  },
  unreadBadge: {
    backgroundColor: '#007AFF',
    minWidth: 20,
    height: 20,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  unreadBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#fff',
  },
  browseGroupsSection: {
    padding: 40,
    alignItems: 'center',
  },
  browseGroupsLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 16,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.4,
  },
  browseGroupsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.2)',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  browseGroupsIcon: {
    fontSize: 20,
  },
  browseGroupsText: {
    color: '#007AFF',
    fontWeight: '900',
    fontSize: 14,
  },
  mainHeader: {
    paddingHorizontal: 16,
    paddingVertical: 32,
    flexDirection: 'column',
  },
  mainHeaderLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 4,
    marginBottom: 8,
  },
  mainHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mainHeaderTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -1,
  },
  mainHeaderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerActionButton: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerActionIcon: {
    fontSize: 20,
    color: '#111827',
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#FF9F1C',
    borderWidth: 2,
    borderColor: '#fff',
  },
  categoriesScroll: {
    marginHorizontal: -16,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    gap: 16,
    paddingBottom: 8,
  },
  categoryItem: {
    alignItems: 'center',
    gap: 8,
    minWidth: 75,
  },
  categoryIcon: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  categoryIconActive: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
  },
  categoryIconText: {
    fontSize: 24,
  },
  categoryLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#6B7280',
    textTransform: 'uppercase',
    opacity: 0.7,
  },
  section: {
    gap: 24,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    opacity: 0.8,
    marginTop: 4,
  },
  exploreCards: {
    gap: 16,
  },
  exploreCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  exploreCardBackground: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 160,
    height: 160,
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
    borderBottomLeftRadius: 999,
  },
  exploreCardBackgroundOrange: {
    backgroundColor: 'rgba(255, 159, 28, 0.05)',
  },
  exploreCardIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    position: 'relative',
    zIndex: 10,
  },
  exploreCardIconOrange: {
    backgroundColor: 'rgba(255, 159, 28, 0.1)',
  },
  exploreCardIconText: {
    fontSize: 32,
  },
  exploreCardContent: {
    flex: 1,
    position: 'relative',
    zIndex: 10,
  },
  exploreCardTitle: {
    fontWeight: '900',
    fontSize: 18,
    color: '#111827',
    marginBottom: 6,
  },
  exploreCardSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '700',
    opacity: 0.6,
  },
  exploreCardArrow: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 10,
  },
  exploreCardArrowOrange: {
    backgroundColor: 'rgba(255, 159, 28, 0.1)',
  },
  exploreCardArrowIcon: {
    fontSize: 20,
    color: '#111827',
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  activityHeaderIcon: {
    fontSize: 18,
  },
  activityHeaderTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#111827',
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.4,
  },
  activityCard: {
    backgroundColor: '#fff',
    borderRadius: 32,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#FAFAFA',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
  },
  activityAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  activityAvatarText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#8B5CF6',
  },
  activityContent: {
    flex: 1,
    minWidth: 0,
  },
  activityHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  activityName: {
    fontSize: 14,
    fontWeight: '900',
    color: '#111827',
  },
  activityTime: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  activityMessage: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '700',
    opacity: 0.7,
    fontStyle: 'italic',
  },
});
