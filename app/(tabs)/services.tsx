import { api } from '@/src/services/api';
import { Appointment, Course, Expert } from '@/src/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ResizeMode, Video } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const APPOINTMENTS_KEY = '@appointments';

type ServicesSubView = 'main' | 'allExperts' | 'expertProfile' | 'courseDetail';

export default function ServicesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ expertId?: string }>();
  const [view, setView] = useState<ServicesSubView>('main');
  const [selectedExpert, setSelectedExpert] = useState<Expert | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeCourseTab, setActiveCourseTab] = useState<'video' | 'ppt'>('video');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingStep, setBookingStep] = useState<'time' | 'success'>('time');
  const [selectedDate, setSelectedDate] = useState('Oct 26');
  const [selectedTime, setSelectedTime] = useState('10:00 AM');
  const [showStickyActions, setShowStickyActions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);

  const experts: Expert[] = [
    {
      id: '1',
      name: 'Sarah Jones',
      role: 'BCBA Coach',
      color: '#E6F4FE',
      img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&h=1200&auto=format&fit=crop',
      rating: '4.9',
      reviews: '128',
      experience: '12 Years',
      age: 38,
      gender: 'Female',
      languages: ['English', 'Spanish'],
      serviceType: 'Telehealth & Clinic',
      education: 'M.S. in Applied Behavior Analysis, FIT',
      philosophy: 'Neuro-affirming care that prioritizes functional communication over compliance.',
      bio: "I specialize in Early Intervention and Functional Communication Training. My approach focuses on empowering parents to become their child's best advocate through evidence-based strategies.",
      specialties: ['Early Intervention', 'FCT', 'Parent Training', 'Social Skills'],
    },
    {
      id: '2',
      name: 'Dr. Mark Chen',
      role: 'Speech Pathologist',
      color: '#FFF4E6',
      img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=800&h=1200&auto=format&fit=crop',
      rating: '5.0',
      reviews: '84',
      experience: '15 Years',
      age: 45,
      gender: 'Male',
      languages: ['English', 'Mandarin'],
      serviceType: 'Home Visits & Clinic',
      education: 'Ph.D in Communication Sciences, NYU',
      philosophy: 'Total Communication approach, integrating high-tech AAC with natural gestures.',
      bio: 'Expert in non-verbal communication and AAC devices. I believe every child has a voice, and it is our job to help them find the tools to express it.',
      specialties: ['AAC', 'Articulation', 'Social Pragmatics', 'Non-verbal Support'],
    },
    {
      id: '3',
      name: 'Lisa Wang',
      role: 'Occupational Therapist',
      color: '#F3E8FF',
      img: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?q=80&w=800&h=1200&auto=format&fit=crop',
      rating: '4.8',
      reviews: '92',
      experience: '8 Years',
      age: 32,
      gender: 'Female',
      languages: ['English'],
      serviceType: 'Clinic Only',
      education: 'O.T.D, University of Southern California',
      philosophy: 'Sensory-first intervention focusing on the environment rather than just the individual.',
      bio: 'Focused on sensory integration and activities of daily living. I help children navigate their environment with confidence.',
      specialties: ['Sensory Integration', 'Fine Motor', 'ADLs', 'Handwriting'],
    },
    {
      id: '4',
      name: 'Dr. Emily Rodriguez',
      role: 'Pediatric Neurologist',
      color: '#E0F2FE',
      img: 'https://images.unsplash.com/photo-1559839734-2b71f15367ef?q=80&w=800&h=1200&auto=format&fit=crop',
      rating: '5.0',
      reviews: '210',
      experience: '20 Years',
      age: 52,
      gender: 'Female',
      languages: ['English', 'Portuguese'],
      serviceType: 'Hospital & Clinic',
      education: 'M.D. from Johns Hopkins University',
      philosophy: 'Holistic medical management with a focus on neurodiversity-affirming diagnostics.',
      bio: 'Specializing in neurodevelopmental conditions, I provide comprehensive assessments and medical management for children on the spectrum, focusing on brain-behavior relationships.',
      specialties: ['Neurology', 'Diagnostics', 'Sleep Support', 'Seizure Management'],
    },
    {
      id: '5',
      name: 'James Wilson',
      role: 'Behavioral Nutritionist',
      color: '#F0FDF4',
      img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=800&h=1200&auto=format&fit=crop',
      rating: '4.7',
      reviews: '56',
      experience: '10 Years',
      age: 41,
      gender: 'Male',
      languages: ['English', 'French'],
      serviceType: 'Telehealth Only',
      education: 'R.D.N, Tufts University',
      philosophy: 'Positive Exposure and Food Neutrality for selective eaters.',
      bio: 'I help families navigate picky eating and gastrointestinal sensitivities common in autism through gentle behavioral nutritional therapy.',
      specialties: ['Feeding Therapy', 'Selective Eating', 'Gut Health', 'Mealtime Prep'],
    },
    {
      id: '6',
      name: 'Maya Patel',
      role: 'Music Therapist',
      color: '#FEFCE8',
      img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=200&h=200&auto=format&fit=crop',
      rating: '4.9',
      reviews: '112',
      experience: '7 Years',
      age: 29,
      gender: 'Female',
      languages: ['English', 'Hindi', 'Gujarati'],
      serviceType: 'Clinic & Home',
      education: 'M.A. in Music Therapy, NYU',
      philosophy: 'Using rhythmic auditory stimulation to enhance motor and speech pathways.',
      bio: 'Using the power of rhythm and melody to unlock communication and emotional regulation. Music is a universal bridge for many autistic learners.',
      specialties: ['Auditory Processing', 'Emotional Regulation', 'Social Rhythm', 'Expressive Arts'],
    },
  ];

  const libraryCourses: Course[] = [
    {
      id: 'c1',
      title: 'Decoding Sensory Overload',
      tag: 'Animation',
      modules: '5 modules • 15 mins',
      img: 'https://images.unsplash.com/photo-1588075592446-265fd1e6e76f?q=80&w=400&h=400&auto=format&fit=crop',
      style: 'text-primary bg-primary/5',
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      description:
        'Understand the biological mechanisms behind sensory processing disorders through high-quality 3D animations.',
      slides: [
        {
          id: 1,
          img: 'https://images.unsplash.com/photo-1617791160505-6f00504e3519?q=80&w=600&h=400&auto=format&fit=crop',
          title: 'What is Overload?',
          text: 'When the brain receives more input than it can process.',
        },
        {
          id: 2,
          img: 'https://images.unsplash.com/photo-1550439062-609e1531270e?q=80&w=600&h=400&auto=format&fit=crop',
          title: 'Nervous System',
          text: 'How the flight-or-fight response is triggered.',
        },
        {
          id: 3,
          img: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?q=80&w=600&h=400&auto=format&fit=crop',
          title: 'Grounding Techniques',
          text: 'Immediate steps to soothe a sensory crisis.',
        },
      ],
    },
    {
      id: 'c2',
      title: 'ABA 101: ABC Charts',
      tag: 'Clinical Video',
      modules: '3 modules • 42 mins',
      img: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=400&h=400&auto=format&fit=crop',
      style: 'text-secondary bg-secondary/5',
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      description: 'Learn to track behaviors using Antecedent-Behavior-Consequence clinical mapping techniques.',
      slides: [
        {
          id: 1,
          img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=600&h=400&auto=format&fit=crop',
          title: 'A is for Antecedent',
          text: 'What happened immediately before the behavior?',
        },
        {
          id: 2,
          img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&h=400&auto=format&fit=crop',
          title: 'The Behavior',
          text: 'Describe the action in measurable, objective terms.',
        },
        {
          id: 3,
          img: 'https://images.unsplash.com/photo-1454165833767-027ffea9e778?q=80&w=600&h=400&auto=format&fit=crop',
          title: 'Consequences',
          text: 'How did the environment react? What maintained the action?',
        },
      ],
    },
    {
      id: 'c3',
      title: 'Prompt Fading Strategies',
      tag: 'Interactive Tech',
      modules: '8 modules • 1.5 hours',
      img: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?q=80&w=400&h=400&auto=format&fit=crop',
      style: 'text-warm-purple bg-warm-purple/5',
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
      description: 'Master the art of fading support to encourage independence in daily living tasks.',
      slides: [
        {
          id: 1,
          img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=600&h=400&auto=format&fit=crop',
          title: 'Prompt Hierarchy',
          text: 'From Most-to-Least to Least-to-Most prompts.',
        },
        {
          id: 2,
          img: 'https://images.unsplash.com/photo-1434039319360-859174b26002?q=80&w=600&h=400&auto=format&fit=crop',
          title: 'Fading Latency',
          text: 'Waiting longer before providing the cue.',
        },
        {
          id: 3,
          img: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=600&h=400&auto=format&fit=crop',
          title: 'Independence Goals',
          text: 'Reaching mastery without environmental cues.',
        },
      ],
    },
  ];

  useEffect(() => {
    if (params.expertId) {
      const expert = experts.find((e) => e.id === params.expertId);
      if (expert) {
        setSelectedExpert(expert);
        setView('expertProfile');
        setShowStickyActions(true);
      }
    }
  }, [params.expertId]);

  const handleScroll = Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
    useNativeDriver: false,
    listener: (event: any) => {
      const offsetY = event.nativeEvent.contentOffset.y;
      setShowStickyActions(offsetY > 80);
    },
  });

  const handleSelectExpert = (e: Expert) => {
    setSelectedExpert(e);
    setView('expertProfile');
    setShowStickyActions(false);
  };

  const handleSelectCourse = (c: Course) => {
    setSelectedCourse(c);
    setView('courseDetail');
    setActiveCourseTab('video');
  };

  const handleBack = () => {
    setView('main');
    setShowStickyActions(false);
    if (params.expertId) {
      router.back();
    }
  };

  const handleConfirmBooking = async () => {
    if (selectedExpert) {
      const appointment: Appointment = {
        id: Date.now().toString(),
        expertId: selectedExpert.id,
        expertName: selectedExpert.name,
        expertRole: selectedExpert.role,
        expertImg: selectedExpert.img || selectedExpert.imageUrl || '',
        date: selectedDate,
        time: selectedTime,
      };

      try {
        await api.bookAppointment(appointment);
        // Save to local storage
        const existing = await AsyncStorage.getItem(APPOINTMENTS_KEY);
        const appointments = existing ? JSON.parse(existing) : [];
        appointments.push(appointment);
        await AsyncStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
      } catch (error) {
        console.error('Error booking appointment:', error);
      }

      setBookingStep('success');
      setTimeout(() => {
        setIsBooking(false);
        setBookingStep('time');
        handleBack();
      }, 2000);
    }
  };

  const renderExpertCard = (e: Expert, compact = true) => (
    <TouchableOpacity
      key={e.id}
      style={[styles.expertCard, !compact && styles.expertCardFull]}
      onPress={() => handleSelectExpert(e)}>
      <View style={styles.expertCardAvatarContainer}>
        <Image source={{ uri: e.img }} style={styles.expertCardAvatar} />
        <View style={styles.expertCardRating}>
          <Text style={styles.expertCardRatingIcon}>⭐</Text>
          <Text style={styles.expertCardRatingText}>{e.rating}</Text>
        </View>
      </View>
      <Text style={styles.expertCardName} numberOfLines={1}>
        {e.name}
      </Text>
      <Text style={styles.expertCardRole}>{e.role}</Text>
      <TouchableOpacity style={styles.expertCardButton}>
        <Text style={styles.expertCardButtonText}>Profile</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const filteredExperts = searchQuery
    ? experts.filter(
        (e) =>
          e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.specialties?.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    : experts;

  if (view === 'courseDetail' && selectedCourse) {
    return (
      <View style={styles.container}>
        <View style={styles.courseHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => setView('main')}>
            <Text style={styles.backButtonIcon}>←</Text>
          </TouchableOpacity>
          <View style={styles.courseHeaderCenter}>
            <Text style={styles.courseHeaderTitle} numberOfLines={1}>
              {selectedCourse.title}
            </Text>
            <Text style={styles.courseHeaderTag}>{selectedCourse.tag}</Text>
          </View>
          <TouchableOpacity style={styles.bookmarkButton}>
            <Text style={styles.bookmarkIcon}>🔖</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.courseContent} contentContainerStyle={styles.courseContentInner}>
          <View style={styles.courseTabs}>
            <TouchableOpacity
              style={[styles.courseTab, activeCourseTab === 'video' && styles.courseTabActive]}
              onPress={() => setActiveCourseTab('video')}>
              <Text style={styles.courseTabIcon}>▶</Text>
              <Text
                style={[
                  styles.courseTabText,
                  activeCourseTab === 'video' && styles.courseTabTextActive,
                ]}>
                Video Lesson
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.courseTab, activeCourseTab === 'ppt' && styles.courseTabActiveOrange]}
              onPress={() => setActiveCourseTab('ppt')}>
              <Text style={styles.courseTabIcon}>📊</Text>
              <Text
                style={[
                  styles.courseTabText,
                  activeCourseTab === 'ppt' && styles.courseTabTextActive,
                ]}>
                Materials (PPT)
              </Text>
            </TouchableOpacity>
          </View>

          {activeCourseTab === 'video' ? (
            <View style={styles.videoSection}>
              <View style={styles.videoContainer}>
                <Video
                  source={{ uri: selectedCourse.videoUrl }}
                  style={styles.video}
                  useNativeControls
                  resizeMode={ResizeMode.CONTAIN}
                  posterSource={{ uri: selectedCourse.img }}
                />
              </View>
              <Text style={styles.videoSectionTitle}>About this session</Text>
              <Text style={styles.videoSectionText}>{selectedCourse.description}</Text>
            </View>
          ) : (
            <View style={styles.slidesSection}>
              <View style={styles.slidesHeader}>
                <Text style={styles.slidesTitle}>Slide Deck</Text>
                <Text style={styles.slidesCount}>{selectedCourse.slides.length} Slides Available</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.slidesScroll}
                contentContainerStyle={styles.slidesScrollContent}>
                {selectedCourse.slides.map((slide) => (
                  <View key={slide.id} style={styles.slideCard}>
                    <Image source={{ uri: slide.img }} style={styles.slideImage} />
                    <View style={styles.slideContent}>
                      <Text style={styles.slideTitle}>{slide.title}</Text>
                      <Text style={styles.slideText}>{slide.text}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  if (view === 'expertProfile' && selectedExpert) {
    const stickyActionsOpacity = showStickyActions ? 1 : 0;
    const stickyActionsTranslateY = showStickyActions ? 0 : 80;

    return (
      <View style={styles.container}>
        <View style={styles.expertProfileHeader}>
          <TouchableOpacity style={styles.expertProfileBackButton} onPress={handleBack}>
            <Text style={styles.expertProfileBackIcon}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.expertProfileFavoriteButton}>
            <Text style={styles.expertProfileFavoriteIcon}>❤️</Text>
          </TouchableOpacity>
        </View>

        <Animated.ScrollView
          ref={scrollRef}
          style={styles.expertProfileScroll}
          onScroll={handleScroll}
          scrollEventThrottle={16}>
          <View style={styles.expertProfileHero}>
            <Image source={{ uri: selectedExpert.img }} style={styles.expertProfileHeroImage} />
            <View style={styles.expertProfileHeroOverlay} />
          </View>

          <View style={styles.expertProfileContent}>
            <View style={styles.expertProfileCard}>
              <View style={styles.expertProfileCardHeader}>
                <Text style={styles.expertProfileName}>{selectedExpert.name}</Text>
                <Text style={styles.expertProfileRole}>{selectedExpert.role}</Text>
              </View>

              <View style={styles.expertProfileStats}>
                <View style={styles.expertProfileStat}>
                  <Text style={styles.expertProfileStatValue}>{selectedExpert.age}</Text>
                  <Text style={styles.expertProfileStatLabel}>Age</Text>
                </View>
                <View style={[styles.expertProfileStat, styles.expertProfileStatBorder]}>
                  <Text style={styles.expertProfileStatValue}>{selectedExpert.gender}</Text>
                  <Text style={styles.expertProfileStatLabel}>Gender</Text>
                </View>
                <View style={[styles.expertProfileStat, styles.expertProfileStatBorder]}>
                  <Text style={styles.expertProfileStatValue}>
                    {selectedExpert.experience?.split(' ')[0] || 'N/A'}
                  </Text>
                  <Text style={styles.expertProfileStatLabel}>Yrs Exp</Text>
                </View>
                <View style={styles.expertProfileStat}>
                  <Text style={styles.expertProfileStatValue}>{selectedExpert.rating}</Text>
                  <Text style={styles.expertProfileStatLabel}>Rating</Text>
                </View>
              </View>
            </View>

            <View style={styles.expertProfileSections}>
              <View style={styles.expertProfileSection}>
                <View style={styles.expertProfileSectionHeader}>
                  <Text style={styles.expertProfileSectionIcon}>🧠</Text>
                  <Text style={styles.expertProfileSectionTitle}>Clinical Philosophy</Text>
                </View>
                <View style={styles.expertProfileSectionCard}>
                  <Text style={styles.expertProfileSectionText}>{selectedExpert.philosophy}</Text>
                </View>
              </View>

              <View style={styles.expertProfileSection}>
                <View style={styles.expertProfileSectionHeader}>
                  <Text style={styles.expertProfileSectionIcon}>✓</Text>
                  <Text style={styles.expertProfileSectionTitle}>Logistics & Access</Text>
                </View>
                <View style={styles.expertProfileSectionCard}>
                  <View style={styles.expertProfileLogisticsRow}>
                    <View style={styles.expertProfileLogisticsIcon}>
                      <Text style={styles.expertProfileLogisticsIconText}>🌐</Text>
                    </View>
                    <View>
                      <Text style={styles.expertProfileLogisticsLabel}>Languages</Text>
                      <Text style={styles.expertProfileLogisticsValue}>
                        {selectedExpert.languages?.join(', ') || 'N/A'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.expertProfileLogisticsRow}>
                    <View style={[styles.expertProfileLogisticsIcon, styles.expertProfileLogisticsIconPrimary]}>
                      <Text style={styles.expertProfileLogisticsIconText}>📍</Text>
                    </View>
                    <View>
                      <Text style={styles.expertProfileLogisticsLabel}>Service Format</Text>
                      <Text style={styles.expertProfileLogisticsValue}>
                        {selectedExpert.serviceType}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.expertProfileSection}>
                <View style={styles.expertProfileSectionHeader}>
                  <Text style={styles.expertProfileSectionIcon}>📚</Text>
                  <Text style={styles.expertProfileSectionTitle}>Credentials</Text>
                </View>
                <Text style={styles.expertProfileCredentials}>{selectedExpert.education}</Text>
              </View>

              <View style={styles.expertProfileSection}>
                <View style={styles.expertProfileSectionHeader}>
                  <Text style={styles.expertProfileSectionIcon}>⭐</Text>
                  <Text style={styles.expertProfileSectionTitle}>Specialist Focus</Text>
                </View>
                <View style={styles.expertProfileSpecialties}>
                  {selectedExpert.specialties?.map((tag) => (
                    <View key={tag} style={styles.expertProfileSpecialty}>
                      <Text style={styles.expertProfileSpecialtyText}>{tag}</Text>
                    </View>
                  )) || <Text style={styles.expertProfileSpecialtyText}>No specialties listed</Text>}
                </View>
              </View>
            </View>
          </View>
        </Animated.ScrollView>

        <Animated.View
          style={[
            styles.stickyActions,
            {
              opacity: stickyActionsOpacity,
              transform: [{ translateY: stickyActionsTranslateY }],
            },
          ]}
          pointerEvents={showStickyActions ? 'auto' : 'none'}>
          <View style={styles.stickyActionsContent}>
            <TouchableOpacity
              style={styles.stickyActionsBookButton}
              onPress={() => setIsBooking(true)}>
              <Text style={styles.stickyActionsBookIcon}>📅</Text>
              <Text style={styles.stickyActionsBookText}>Book</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.stickyActionsConnectButton}>
              <Text style={styles.stickyActionsConnectIcon}>💬</Text>
              <Text style={styles.stickyActionsConnectText}>Connect (10 Free)</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {isBooking && (
          <View style={styles.bookingModal}>
            <TouchableOpacity
              style={styles.bookingModalOverlay}
              onPress={() => setIsBooking(false)}
            />
            <View style={styles.bookingModalContent}>
              {bookingStep === 'time' ? (
                <>
                  <View style={styles.bookingModalHeader}>
                    <Text style={styles.bookingModalTitle}>Book Session</Text>
                    <TouchableOpacity
                      style={styles.bookingModalClose}
                      onPress={() => setIsBooking(false)}>
                      <Text style={styles.bookingModalCloseIcon}>✕</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.bookingModalBody}>
                    <View style={styles.bookingSection}>
                      <Text style={styles.bookingSectionLabel}>Select Date</Text>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.bookingDatesScroll}
                        contentContainerStyle={styles.bookingDatesContent}>
                        {['Oct 26', 'Oct 27', 'Oct 28', 'Oct 29'].map((date) => (
                          <TouchableOpacity
                            key={date}
                            style={[
                              styles.bookingDateButton,
                              selectedDate === date && styles.bookingDateButtonActive,
                            ]}
                            onPress={() => setSelectedDate(date)}>
                            <Text
                              style={[
                                styles.bookingDateText,
                                selectedDate === date && styles.bookingDateTextActive,
                              ]}>
                              {date}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>

                    <View style={styles.bookingSection}>
                      <Text style={styles.bookingSectionLabel}>Available Times</Text>
                      <View style={styles.bookingTimesGrid}>
                        {['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '05:30 PM'].map(
                          (time) => (
                            <TouchableOpacity
                              key={time}
                              style={[
                                styles.bookingTimeButton,
                                selectedTime === time && styles.bookingTimeButtonActive,
                              ]}
                              onPress={() => setSelectedTime(time)}>
                              <Text
                                style={[
                                  styles.bookingTimeText,
                                  selectedTime === time && styles.bookingTimeTextActive,
                                ]}>
                                {time}
                              </Text>
                            </TouchableOpacity>
                          ),
                        )}
                      </View>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.bookingConfirmButton} onPress={handleConfirmBooking}>
                    <Text style={styles.bookingConfirmText}>Confirm Appointment</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <View style={styles.bookingSuccess}>
                  <View style={styles.bookingSuccessIcon}>
                    <Text style={styles.bookingSuccessIconText}>✓</Text>
                  </View>
                  <Text style={styles.bookingSuccessTitle}>Booked!</Text>
                  <Text style={styles.bookingSuccessText}>
                    Your session with {selectedExpert.name.split(' ')[0]} has been scheduled for{' '}
                    {selectedDate} at {selectedTime}.
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Support Hub</Text>
          <Text style={styles.headerSubtitle}>Expert Clinical Care</Text>
        </View>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Find therapists..."
            placeholderTextColor="#D1D5DB"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <Text style={styles.sectionTitle}>Clinical Experts</Text>
              <View style={styles.sectionIndicator} />
            </View>
            <TouchableOpacity
              style={styles.sectionSeeAll}
              onPress={() => setView('allExperts')}>
              <Text style={styles.sectionSeeAllText}>See all</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.expertsScroll}
            contentContainerStyle={styles.expertsScrollContent}>
            {filteredExperts.map((e) => renderExpertCard(e))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Therapy Library</Text>
            <TouchableOpacity>
              <Text style={styles.sectionBrowseAll}>Browse All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.coursesList}>
            {libraryCourses.map((course) => (
              <TouchableOpacity
                key={course.id}
                style={styles.courseCard}
                onPress={() => handleSelectCourse(course)}>
                <Image source={{ uri: course.img }} style={styles.courseCardImage} />
                <View style={styles.courseCardContent}>
                  <View style={styles.courseCardTag}>
                    <Text style={styles.courseCardTagText}>{course.tag}</Text>
                  </View>
                  <Text style={styles.courseCardTitle} numberOfLines={1}>
                    {course.title}
                  </Text>
                  <Text style={styles.courseCardModules}>{course.modules}</Text>
                </View>
              </TouchableOpacity>
            ))}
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
  header: {
    padding: 24,
    paddingTop: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontSize: 10,
    color: '#007AFF',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 6,
    marginTop: 6,
  },
  content: {
    flex: 1,
  },
  contentInner: {
    paddingHorizontal: 24,
    paddingBottom: 128,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 26,
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  searchIcon: {
    fontSize: 22,
    color: '#9CA3AF',
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  section: {
    marginBottom: 56,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
    paddingHorizontal: 4,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
  },
  sectionIndicator: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  sectionSeeAll: {
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  sectionSeeAllText: {
    color: '#007AFF',
    fontWeight: '900',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  sectionBrowseAll: {
    color: '#6B7280',
    fontWeight: '900',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.4,
  },
  expertsScroll: {
    marginHorizontal: -24,
  },
  expertsScrollContent: {
    paddingHorizontal: 24,
    gap: 20,
  },
  expertCard: {
    minWidth: 180,
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    alignItems: 'center',
  },
  expertCardFull: {
    width: '100%',
  },
  expertCardAvatarContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  expertCardAvatar: {
    width: 96,
    height: 96,
    borderRadius: 999,
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  expertCardRating: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#FAFAFA',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  expertCardRatingIcon: {
    fontSize: 12,
  },
  expertCardRatingText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#111827',
  },
  expertCardName: {
    fontWeight: '900',
    fontSize: 15,
    color: '#111827',
    marginBottom: 2,
    width: '100%',
    textAlign: 'center',
  },
  expertCardRole: {
    fontSize: 10,
    color: '#007AFF',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 16,
  },
  expertCardButton: {
    width: '100%',
    paddingVertical: 12,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    borderRadius: 16,
  },
  expertCardButtonText: {
    color: '#007AFF',
    fontSize: 11,
    fontWeight: '900',
    textAlign: 'center',
  },
  coursesList: {
    gap: 20,
  },
  courseCard: {
    flexDirection: 'row',
    gap: 20,
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#FAFAFA',
  },
  courseCardImage: {
    width: 112,
    height: 112,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  courseCardContent: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  courseCardTag: {
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.1)',
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  courseCardTagText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  courseCardTitle: {
    fontWeight: '900',
    fontSize: 17,
    color: '#111827',
    lineHeight: 20,
    marginBottom: 6,
  },
  courseCardModules: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '700',
    opacity: 0.6,
    lineHeight: 18,
  },
  courseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 48,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#FAFAFA',
  },
  backButton: {
    padding: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
  },
  backButtonIcon: {
    fontSize: 20,
    color: '#111827',
  },
  courseHeaderCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  courseHeaderTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#111827',
  },
  courseHeaderTag: {
    fontSize: 10,
    fontWeight: '900',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 2,
  },
  bookmarkButton: {
    padding: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
  },
  bookmarkIcon: {
    fontSize: 20,
  },
  courseContent: {
    flex: 1,
  },
  courseContentInner: {
    paddingBottom: 80,
  },
  courseTabs: {
    flexDirection: 'row',
    gap: 8,
    padding: 16,
  },
  courseTab: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 24,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  courseTabActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  courseTabActiveOrange: {
    backgroundColor: '#FF9F1C',
    borderColor: '#FF9F1C',
    shadowColor: '#FF9F1C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  courseTabIcon: {
    fontSize: 16,
  },
  courseTabText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#6B7280',
  },
  courseTabTextActive: {
    color: '#fff',
  },
  videoSection: {
    padding: 16,
  },
  videoContainer: {
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    borderRadius: 40,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  videoSectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 12,
  },
  videoSectionText: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 22,
    fontWeight: '500',
    marginBottom: 32,
  },
  slidesSection: {
    padding: 16,
  },
  slidesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  slidesTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
  },
  slidesCount: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    opacity: 0.5,
  },
  slidesScroll: {
    marginHorizontal: -16,
  },
  slidesScrollContent: {
    paddingHorizontal: 16,
    gap: 16,
    paddingBottom: 16,
  },
  slideCard: {
    minWidth: 300,
    backgroundColor: '#fff',
    borderRadius: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    overflow: 'hidden',
    height: 400,
  },
  slideImage: {
    width: '100%',
    height: 240,
  },
  slideContent: {
    padding: 32,
    flex: 1,
    justifyContent: 'center',
  },
  slideTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  slideText: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
    fontWeight: '700',
    opacity: 0.7,
  },
  expertProfileHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 48,
    zIndex: 40,
  },
  expertProfileBackButton: {
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  expertProfileBackIcon: {
    fontSize: 20,
    color: '#111827',
  },
  expertProfileFavoriteButton: {
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  expertProfileFavoriteIcon: {
    fontSize: 20,
  },
  expertProfileScroll: {
    flex: 1,
  },
  expertProfileHero: {
    height: 420,
    width: '100%',
    position: 'relative',
  },
  expertProfileHeroImage: {
    width: '100%',
    height: '100%',
  },
  expertProfileHeroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  expertProfileContent: {
    position: 'relative',
    zIndex: 10,
    marginTop: -96,
    paddingHorizontal: 24,
    paddingBottom: 192,
  },
  expertProfileCard: {
    backgroundColor: '#fff',
    borderRadius: 48,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 32,
  },
  expertProfileCardHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  expertProfileName: {
    fontSize: 30,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  expertProfileRole: {
    color: '#007AFF',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 4,
    fontSize: 11,
    marginBottom: 24,
  },
  expertProfileStats: {
    flexDirection: 'row',
    paddingVertical: 24,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#FAFAFA',
  },
  expertProfileStat: {
    flex: 1,
    alignItems: 'center',
  },
  expertProfileStatBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#F3F4F6',
  },
  expertProfileStatValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  expertProfileStatLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 4,
  },
  expertProfileSections: {
    gap: 40,
    paddingHorizontal: 8,
  },
  expertProfileSection: {
    gap: 16,
  },
  expertProfileSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expertProfileSectionIcon: {
    fontSize: 18,
  },
  expertProfileSectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 3,
    color: '#9CA3AF',
  },
  expertProfileSectionCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.05)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  expertProfileSectionText: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 20,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  expertProfileLogisticsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  expertProfileLogisticsIcon: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 159, 28, 0.1)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expertProfileLogisticsIconPrimary: {
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
  },
  expertProfileLogisticsIconText: {
    fontSize: 20,
  },
  expertProfileLogisticsLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#9CA3AF',
    textTransform: 'uppercase',
  },
  expertProfileLogisticsValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
    marginTop: 2,
  },
  expertProfileCredentials: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    lineHeight: 20,
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(0, 122, 255, 0.3)',
  },
  expertProfileSpecialties: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  expertProfileSpecialty: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  expertProfileSpecialtyText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#007AFF',
  },
  stickyActions: {
    position: 'absolute',
    bottom: 96,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    zIndex: 50,
  },
  stickyActionsContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: 12,
    borderRadius: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    borderWidth: 1,
    borderColor: '#fff',
    flexDirection: 'row',
    gap: 8,
  },
  stickyActionsBookButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: 'rgba(0, 122, 255, 0.5)',
    paddingVertical: 16,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  stickyActionsBookIcon: {
    fontSize: 18,
  },
  stickyActionsBookText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '900',
  },
  stickyActionsConnectButton: {
    flex: 1.5,
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 30,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  stickyActionsConnectIcon: {
    fontSize: 20,
    color: '#fff',
  },
  stickyActionsConnectText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  bookingModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    zIndex: 60,
  },
  bookingModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  bookingModalContent: {
    backgroundColor: '#fff',
    width: '100%',
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    padding: 32,
    paddingBottom: 48,
  },
  bookingModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  bookingModalTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
  },
  bookingModalClose: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingModalCloseIcon: {
    fontSize: 20,
    color: '#9CA3AF',
  },
  bookingModalBody: {
    gap: 32,
  },
  bookingSection: {
    gap: 16,
  },
  bookingSectionLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  bookingDatesScroll: {
    marginHorizontal: -32,
  },
  bookingDatesContent: {
    paddingHorizontal: 32,
    gap: 12,
    paddingBottom: 8,
  },
  bookingDateButton: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 24,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  bookingDateButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  bookingDateText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#6B7280',
  },
  bookingDateTextActive: {
    color: '#fff',
  },
  bookingTimesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  bookingTimeButton: {
    flex: 1,
    minWidth: '30%',
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  bookingTimeButtonActive: {
    backgroundColor: '#FF9F1C',
    borderColor: '#FF9F1C',
    shadowColor: '#FF9F1C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  bookingTimeText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#6B7280',
    textAlign: 'center',
  },
  bookingTimeTextActive: {
    color: '#fff',
  },
  bookingConfirmButton: {
    width: '100%',
    backgroundColor: '#007AFF',
    paddingVertical: 20,
    borderRadius: 32,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    marginTop: 40,
  },
  bookingConfirmText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
  },
  bookingSuccess: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  bookingSuccessIcon: {
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  bookingSuccessIconText: {
    fontSize: 48,
    color: '#007AFF',
  },
  bookingSuccessTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 8,
  },
  bookingSuccessText: {
    color: '#6B7280',
    fontWeight: '700',
    paddingHorizontal: 40,
    textAlign: 'center',
  },
});
