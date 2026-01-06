import { api } from '@/src/services/api';
import { AppTab, ClinicalReport } from '@/src/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Circle, Defs, Line, LinearGradient, Path, Stop, Svg } from 'react-native-svg';

const PROFILE_KEY = '@child_profile';

interface AthenaLogoProps {
  size?: number;
  animated?: boolean;
}

const AthenaLogo: React.FC<AthenaLogoProps> = ({ size = 48, animated = true }) => {
  return (
    <View style={[styles.logoContainer, { width: size, height: size }]}>
      {animated && <View style={styles.logoPing} />}
      <Svg width={size} height={size} viewBox="0 0 100 100" style={styles.logoSvg}>
        <Defs>
          <LinearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#2EC4B6" stopOpacity="1" />
            <Stop offset="100%" stopColor="#FF9F1C" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Path
          d="M50 20 L30 80 L70 80 Z"
          fill="none"
          stroke="url(#logoGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M35 60 Q50 45 65 60"
          fill="none"
          stroke="url(#logoGrad)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <Circle cx="50" cy="35" r="8" fill="url(#logoGrad)" />
        <Path
          d="M20 30 Q10 40 20 50"
          fill="none"
          stroke="#2EC4B6"
          strokeWidth="4"
          strokeLinecap="round"
          opacity={0.4}
        />
        <Path
          d="M80 30 Q90 40 80 50"
          fill="none"
          stroke="#FF9F1C"
          strokeWidth="4"
          strokeLinecap="round"
          opacity={0.4}
        />
      </Svg>
    </View>
  );
};

export default function AnalyzerScreen() {
  const router = useRouter();
  const [childName, setChildName] = useState('Sammy');
  const [view, setView] = useState<'dashboard' | 'realtime' | 'processing' | 'report' | 'pdf'>('dashboard');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [historicalReports, setHistoricalReports] = useState<ClinicalReport[]>([
    {
      id: 'h1',
      title: 'Sensory Observation - Playground',
      date: 'Oct 24, 2024',
      type: 'Clinical',
      data: {
        summaryTitle: 'Sensory Observation - Playground',
        emotions: { happy: 65, neutral: 20, angry: 5, sad: 5, nervous: 5 },
        whatToDo: `${childName} is responding well to vestibular input on the swings. Maintain this activity but monitor for overstimulation after 15 minutes.`,
        triggerContext: `Swings provide deep sensory regulation for ${childName}. This environment is highly reinforcing for him currently.`,
        behaviorData: [
          { label: 'Visual Stimming', value: 15, type: 'skill' },
          { label: 'Engagement', value: 80, type: 'skill' },
          { label: 'Sensory Seeking', value: 45, type: 'skill' },
        ],
        recommendation: 'Integrate more heavy work activities into daily routine.',
        clinicalSummary: `Client demonstrated high levels of positive affect during vestibular engagement. No significant maladaptive behaviors observed for ${childName}.`,
        reportDate: 'Oct 24, 2024',
      },
    },
    {
      id: 'h2',
      title: 'Communication Baseline Session',
      date: 'Oct 19, 2024',
      type: 'Clinical',
      data: {
        summaryTitle: 'Communication Baseline Session',
        emotions: { happy: 30, neutral: 50, angry: 10, sad: 0, nervous: 10 },
        whatToDo: "Implement the 'Wait' prompt to encourage verbal mands. Reinforce any vocal approximation immediately.",
        triggerContext: 'Frustration arises when desired objects are just out of reach. This is used as a clinical teaching moment.',
        behaviorData: [
          { label: 'Pointing (Mand)', value: 25, type: 'skill' },
          { label: 'Vocalizations', value: 12, type: 'skill' },
          { label: 'Frustration (Mild)', value: 8, type: 'problem' },
        ],
        recommendation: "Focus on 'Help' and 'More' functional communication training.",
        clinicalSummary: `${childName} is beginning to use gestures to request preferred items. Baseline manding rate is 2 per 5-minute interval.`,
        reportDate: 'Oct 19, 2024',
      },
    },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  useEffect(() => {
    loadChildName();
  }, []);

  const loadChildName = async () => {
    try {
      const profileJson = await AsyncStorage.getItem(PROFILE_KEY);
      if (profileJson) {
        const profile = JSON.parse(profileJson);
        if (profile.name) {
          setChildName(profile.name);
        }
      }
    } catch (error) {
      console.error('Error loading child name:', error);
    }
  };

  const startRealtime = async () => {
    if (!permission) {
      const result = await requestPermission();
      if (!result.granted) {
        setError('Camera access denied.');
        return;
      }
    }
    setView('realtime');
    setError(null);
  };

  const captureAndAnalyze = async () => {
    if (!cameraRef.current) return;
    setIsAnalyzing(true);
    setView('processing');

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
      });

      if (photo?.base64) {
        const base64Data = `data:image/jpeg;base64,${photo.base64}`;
        const result = await api.analyzeMedia(base64Data, 'image/jpeg');
        setAnalysisResult(result);
        addToHistory(result);
        setView('report');
      }
    } catch (err) {
      setError('Analysis failed. Please try again.');
      setView('dashboard');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleVideoUpload = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setView('processing');
        setIsAnalyzing(true);

        // For video, we'll extract a frame using ImagePicker
        // In a real app, you might want to use a video processing library
        const imageResult = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });

        if (!imageResult.canceled && imageResult.assets[0]) {
          // Convert image to base64
          const response = await fetch(imageResult.assets[0].uri);
          const blob = await response.blob();
          const reader = new FileReader();
          reader.readAsDataURL(blob);
          reader.onloadend = async () => {
            const base64 = reader.result as string;
            try {
              const analysisResult = await api.analyzeMedia(base64, 'image/jpeg');
              setAnalysisResult(analysisResult);
              addToHistory(analysisResult);
              setView('report');
            } catch (err) {
              setError('Video analysis failed. Please check the file format.');
              setView('dashboard');
            } finally {
              setIsAnalyzing(false);
            }
          };
        }
      }
    } catch (err) {
      setError('Failed to process video.');
      setIsAnalyzing(false);
      setView('dashboard');
    }
  };

  const addToHistory = (result: any) => {
    const newReport: ClinicalReport = {
      id: `rep-${Date.now()}`,
      title: result.summaryTitle || 'Clinical Observation Log',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      data: result,
      type: 'Clinical',
    };
    setHistoricalReports((prev) => [newReport, ...prev]);
  };

  const openHistoricalReport = (report: ClinicalReport) => {
    if (report.data) {
      setAnalysisResult(report.data);
      setView('report');
    } else {
      setError('This archived report contains no live data for preview.');
    }
  };

  const handleNavigate = (tab: AppTab, expertId?: string) => {
    const path = expertId ? `/(tabs)/${tab}?expertId=${expertId}` : `/(tabs)/${tab}`;
    router.push(path as any);
  };

  if (view === 'processing') {
    return (
      <View style={styles.processingContainer}>
        <AthenaLogo size={128} />
        <Text style={styles.processingTitle}>Athena is Analyzing...</Text>
        <Text style={styles.processingSubtitle}>Extracting Clinical Metrics from Session</Text>
      </View>
    );
  }

  if (view === 'realtime') {
    if (!permission?.granted) {
      return (
        <View style={styles.processingContainer}>
          <Text style={styles.processingTitle}>Camera Permission Required</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={requestPermission}>
            <Text style={styles.primaryButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.realtimeContainer}>
        <View style={styles.realtimeHeader}>
          <TouchableOpacity style={styles.closeButton} onPress={() => setView('dashboard')}>
            <Text style={styles.closeButtonIcon}>✕</Text>
          </TouchableOpacity>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Live Vision Mode</Text>
          </View>
        </View>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="front"
        />
        <View style={styles.captureContainer}>
          <TouchableOpacity style={styles.captureButton} onPress={captureAndAnalyze}>
            <View style={styles.captureButtonInner}>
              <Text style={styles.captureIcon}>📊</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (view === 'report' && analysisResult) {
    const { emotions, whatToDo, triggerContext } = analysisResult;
    const emotionList = [
      { label: 'Happy', value: emotions?.happy || 0, icon: '😊', color: '#10B981' },
      { label: 'Neutral', value: emotions?.neutral || 0, icon: '😐', color: '#3B82F6' },
      { label: 'Angry', value: emotions?.angry || 0, icon: '😡', color: '#EF4444' },
      { label: 'Sad', value: emotions?.sad || 0, icon: '😢', color: '#6366F1' },
      { label: 'Nervous', value: emotions?.nervous || 0, icon: '😰', color: '#F59E0B' },
    ].sort((a, b) => b.value - a.value);

    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.reportHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => setView('dashboard')}>
            <Text style={styles.backButtonIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.reportHeaderTitle}>Session Insight</Text>
          <TouchableOpacity style={styles.pdfButton} onPress={() => setView('pdf')}>
            <Text style={styles.pdfButtonIcon}>📄</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emotionSection}>
          <View style={styles.mainEmotionContainer}>
            <Text style={styles.mainEmotionIcon}>{emotionList[0]?.icon || '😊'}</Text>
          </View>
          <Text style={styles.mainEmotionTitle}>Main Emotion: {emotionList[0]?.label || 'Happy'}</Text>
          <Text style={styles.mainEmotionSubtitle}>Clinical Data for {childName}</Text>
        </View>

        <View style={styles.emotionCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardHeaderIcon}>📊</Text>
            <Text style={styles.cardHeaderTitle}>Emotional Spectrum</Text>
          </View>
          <View style={styles.emotionList}>
            {emotionList.map((e) => (
              <View key={e.label} style={styles.emotionItem}>
                <View style={styles.emotionLabelRow}>
                  <Text style={styles.emotionLabel}>
                    {e.icon} {e.label}
                  </Text>
                  <Text style={[styles.emotionValue, e.value > 50 && styles.emotionValueHigh]}>
                    {e.value}%
                  </Text>
                </View>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${e.value}%`, backgroundColor: e.color },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.insightsSection}>
          <View style={styles.insightCard}>
            <View style={styles.insightCardHeader}>
              <Text style={styles.insightCardIcon}>❤️</Text>
              <Text style={styles.insightCardTitle}>Intervention Strategy</Text>
            </View>
            <Text style={styles.insightCardText}>{whatToDo || 'No strategy available.'}</Text>
          </View>

          <View style={[styles.insightCard, styles.insightCardOrange]}>
            <View style={styles.insightCardHeader}>
              <Text style={styles.insightCardIcon}>🧠</Text>
              <Text style={styles.insightCardTitle}>Observation Context</Text>
            </View>
            <Text style={[styles.insightCardText, styles.insightCardTextSub]}>
              {triggerContext || 'No context available.'}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.downloadButton} onPress={() => setView('pdf')}>
          <Text style={styles.downloadButtonIcon}>📄</Text>
          <Text style={styles.downloadButtonText}>Download Report (PDF)</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (view === 'pdf') {
    return (
      <View style={styles.pdfContainer}>
        <View style={styles.pdfHeader}>
          <TouchableOpacity style={styles.closeButton} onPress={() => setView('report')}>
            <Text style={styles.closeButtonIcon}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.pdfHeaderTitle}>PDF Clinical Report</Text>
          <TouchableOpacity style={styles.downloadButtonSmall}>
            <Text style={styles.downloadButtonIcon}>⬇</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.pdfContent} contentContainerStyle={styles.pdfContentInner}>
          <View style={styles.pdfHeaderSection}>
            <View>
              <Text style={styles.pdfTitle}>Athena Analysis</Text>
              <Text style={styles.pdfSubtitle}>Clinical Evidence Record</Text>
            </View>
            <View style={styles.pdfHeaderRight}>
              <Text style={styles.pdfPatient}>Patient: {childName} J.</Text>
              <Text style={styles.pdfDate}>
                Date: {analysisResult?.reportDate || 'Oct 26, 2024'}
              </Text>
            </View>
          </View>

          <View style={styles.pdfSection}>
            <Text style={styles.pdfSectionTitle}>Behavioral Summary</Text>
            <Text style={styles.pdfSectionText}>
              "{analysisResult?.clinicalSummary || 'Comprehensive evaluation complete.'}"
            </Text>
          </View>

          <View style={styles.pdfGrid}>
            <View style={styles.pdfGridItem}>
              <Text style={styles.pdfGridTitle}>Metrics Observed</Text>
              <View style={styles.pdfMetricsList}>
                {analysisResult?.behaviorData?.map((b: any, i: number) => (
                  <View key={i} style={styles.pdfMetricRow}>
                    <Text style={styles.pdfMetricLabel}>{b.label}</Text>
                    <Text style={styles.pdfMetricValue}>{b.value} pts</Text>
                  </View>
                ))}
              </View>
            </View>
            <View style={styles.pdfGridItem}>
              <Text style={styles.pdfGridTitle}>Guidance Protocol</Text>
              <Text style={styles.pdfGridText}>{analysisResult?.whatToDo || 'No guidance available.'}</Text>
            </View>
          </View>

          <View style={styles.specialistCard}>
            <View style={styles.specialistInfo}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&h=200&auto=format&fit=crop',
                }}
                style={styles.specialistAvatar}
              />
              <View style={styles.specialistDetails}>
                <Text style={styles.specialistLabel}>Specialist Recommendation</Text>
                <Text style={styles.specialistName}>Sarah Jones, BCBA</Text>
                <Text style={styles.specialistStatus}>Ready to consult on this report</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.consultButton}
              onPress={() => handleNavigate(AppTab.SERVICES, '1')}>
              <Text style={styles.consultButtonText}>Consult Now</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.pdfFooter}>
            <Text style={styles.pdfFooterText}>Athena Digital BCBA-D</Text>
            <View style={styles.pdfFooterSignature}>
              <Text style={styles.pdfFooterSignatureText}>Athena AI</Text>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.dashboardHeader}>
        <View>
          <Text style={styles.dashboardTitle}>Observer Hub</Text>
          <Text style={styles.dashboardSubtitle}>Clinical Progress Tracker</Text>
        </View>
        <AthenaLogo size={64} animated={false} />
      </View>

      {error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Primary Actions */}
      <View style={styles.actionsGrid}>
        <TouchableOpacity style={styles.actionCard} onPress={startRealtime}>
          <View style={styles.actionIconContainer}>
            <Text style={styles.actionIcon}>📹</Text>
          </View>
          <Text style={styles.actionTitle}>Real-time</Text>
          <Text style={styles.actionSubtitle}>Direct View</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionCard} onPress={handleVideoUpload}>
          <View style={[styles.actionIconContainer, styles.actionIconContainerOrange]}>
            <Text style={styles.actionIcon}>🎬</Text>
          </View>
          <Text style={styles.actionTitle}>Manual Log</Text>
          <Text style={styles.actionSubtitle}>Upload Session</Text>
        </TouchableOpacity>
      </View>

      {/* Weekly Behavior Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryCardHeader}>
          <Text style={styles.summaryCardTitle}>Weekly Behavior Metrics</Text>
          <View style={styles.trendsBadge}>
            <Text style={styles.trendsBadgeText}>TRENDS</Text>
          </View>
        </View>

        <View style={styles.summaryTextContainer}>
          <Text style={styles.summaryText}>
            {childName}'s emotional regulation is showing positive trends, although minor increases
            in aggressive behaviors were noted this week.
          </Text>
        </View>

        <View style={styles.graphContainer}>
          <Text style={styles.graphYLabel}>Frequency</Text>
          <BehaviorFrequencyGraph />
          <View style={styles.graphXLabels}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <Text key={d} style={styles.graphXLabel}>
                {d}
              </Text>
            ))}
          </View>
        </View>
      </View>

      {/* Clinical History List */}
      <View style={styles.historySection}>
        <View style={styles.historyHeader}>
          <Text style={styles.historyTitle}>Clinical History</Text>
          <Text style={styles.historyIcon}>📜</Text>
        </View>
        <View style={styles.historyList}>
          {historicalReports.map((rep) => (
            <TouchableOpacity
              key={rep.id}
              style={styles.historyCard}
              onPress={() => openHistoricalReport(rep)}>
              <View style={styles.historyCardContent}>
                <View style={styles.historyCardIcon}>
                  <Text style={styles.historyCardIconText}>📄</Text>
                </View>
                <View style={styles.historyCardInfo}>
                  <Text style={styles.historyCardTitle} numberOfLines={1}>
                    {rep.title}
                  </Text>
                  <Text style={styles.historyCardDate}>{rep.date}</Text>
                </View>
              </View>
              <View style={styles.historyCardArrow}>
                <Text style={styles.historyCardArrowIcon}>👁</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Expert Recommendations */}
      <View style={styles.expertsSection}>
        <TouchableOpacity
          style={styles.expertsButton}
          onPress={() => handleNavigate(AppTab.SERVICES)}>
          <View style={styles.expertsButtonContent}>
            <View>
              <Text style={styles.expertsButtonLabel}>Professional Guidance</Text>
              <Text style={styles.expertsButtonTitle}>Consult with Experts</Text>
            </View>
            <View style={styles.expertsButtonIcon}>
              <Text style={styles.expertsButtonIconText}>📋</Text>
            </View>
          </View>
        </TouchableOpacity>
        <Text style={styles.expertsSubtitle}>Recommended specialists for {childName}:</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.expertsList}
          contentContainerStyle={styles.expertsListContent}>
          {[
            {
              id: '1',
              name: 'Sarah Jones',
              role: 'BCBA Coach',
              img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&h=200&auto=format&fit=crop',
            },
            {
              id: '2',
              name: 'Dr. Mark Chen',
              role: 'Speech Pathologist',
              img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&h=200&auto=format&fit=crop',
            },
            {
              id: '6',
              name: 'Maya Patel',
              role: 'Music Therapist',
              img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=200&h=200&auto=format&fit=crop',
            },
          ].map((rec) => (
            <TouchableOpacity
              key={rec.id}
              style={styles.expertCard}
              onPress={() => handleNavigate(AppTab.SERVICES, rec.id)}>
              <Image source={{ uri: rec.img }} style={styles.expertCardAvatar} />
              <Text style={styles.expertCardName}>{rec.name.split(' ')[0]}</Text>
              <Text style={styles.expertCardRole} numberOfLines={1}>
                {rec.role}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const BehaviorFrequencyGraph: React.FC = () => {
  const data = [10, 22, 15, 30, 18, 42, 35];
  const width = 340;
  const height = 140;
  const paddingX = 30;
  const paddingY = 20;
  const points = data.map((val, i) => {
    const x = (i * (width - paddingX * 2)) / (data.length - 1) + paddingX;
    const y = height - (val / 50) * (height - paddingY * 2) - paddingY;
    return { x, y };
  });

  let d = `M ${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cpX = (p0.x + p1.x) / 2;
    d += ` C ${cpX},${p0.y} ${cpX},${p1.y} ${p1.x},${p1.y}`;
  }

  return (
    <View style={styles.graphWrapper}>
      <Svg viewBox={`0 0 ${width} ${height}`} style={styles.graphSvg}>
        <Line
          x1={paddingX}
          y1={height - paddingY}
          x2={width - paddingX}
          y2={height - paddingY}
          stroke="#F3F4F6"
          strokeWidth="1"
        />
        <Line
          x1={paddingX}
          y1={height / 2}
          x2={width - paddingX}
          y2={height / 2}
          stroke="#F3F4F6"
          strokeWidth="1"
        />
        <Line
          x1={paddingX}
          y1={paddingY}
          x2={width - paddingX}
          y2={paddingY}
          stroke="#F3F4F6"
          strokeWidth="1"
        />
        <Path d={d} fill="none" stroke="#2EC4B6" strokeWidth="4" strokeLinecap="round" />
        {points.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#2EC4B6" strokeWidth="2" />
        ))}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 160,
  },
  processingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#F9FAFB',
  },
  processingTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
    marginTop: 32,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  processingSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    textAlign: 'center',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.8,
    fontStyle: 'italic',
  },
  realtimeContainer: {
    flex: 1,
    backgroundColor: '#1E293B',
  },
  realtimeHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingTop: 48,
    zIndex: 20,
  },
  closeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 10,
    borderRadius: 999,
  },
  closeButtonIcon: {
    color: '#fff',
    fontSize: 20,
  },
  liveIndicator: {
    backgroundColor: 'rgba(0, 122, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.5)',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#007AFF',
  },
  liveText: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: '#fff',
  },
  camera: {
    flex: 1,
  },
  captureContainer: {
    position: 'absolute',
    bottom: 128,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    backgroundColor: '#fff',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 999,
    borderWidth: 4,
    borderColor: '#007AFF',
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureIcon: {
    fontSize: 32,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
    paddingTop: 40,
  },
  backButton: {
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  backButtonIcon: {
    fontSize: 20,
    color: '#111827',
  },
  reportHeaderTitle: {
    color: '#111827',
    fontWeight: '900',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  pdfButton: {
    padding: 12,
    backgroundColor: '#007AFF',
    borderRadius: 16,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  pdfButtonIcon: {
    fontSize: 20,
    color: '#fff',
  },
  emotionSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  mainEmotionContainer: {
    width: 112,
    height: 112,
    borderRadius: 40,
    backgroundColor: '#fff',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    transform: [{ rotate: '-3deg' }],
  },
  mainEmotionIcon: {
    fontSize: 64,
  },
  mainEmotionTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  mainEmotionSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 4,
    marginTop: 4,
    fontStyle: 'italic',
  },
  emotionCard: {
    backgroundColor: '#fff',
    borderRadius: 40,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.05)',
    marginBottom: 32,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  cardHeaderIcon: {
    fontSize: 16,
  },
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  emotionList: {
    gap: 20,
  },
  emotionItem: {
    gap: 6,
  },
  emotionLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emotionLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  emotionValue: {
    fontSize: 11,
    fontWeight: '900',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  emotionValueHigh: {
    color: '#007AFF',
  },
  progressBar: {
    height: 10,
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  insightsSection: {
    gap: 24,
    marginBottom: 32,
  },
  insightCard: {
    backgroundColor: '#fff',
    padding: 28,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.1)',
  },
  insightCardOrange: {
    borderColor: 'rgba(255, 159, 28, 0.1)',
  },
  insightCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  insightCardIcon: {
    fontSize: 18,
  },
  insightCardTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  insightCardText: {
    fontSize: 14,
    color: '#111827',
    lineHeight: 22,
    fontWeight: '700',
  },
  insightCardTextSub: {
    color: '#6B7280',
    fontWeight: '500',
  },
  downloadButton: {
    width: '100%',
    paddingVertical: 20,
    backgroundColor: '#007AFF',
    borderRadius: 32,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  downloadButtonIcon: {
    fontSize: 20,
    color: '#fff',
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
  },
  pdfContainer: {
    flex: 1,
    backgroundColor: '#E5E7EB',
    padding: 24,
    paddingTop: 64,
  },
  pdfHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  pdfHeaderTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 3,
  },
  downloadButtonSmall: {
    padding: 12,
    backgroundColor: '#007AFF',
    borderRadius: 16,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  pdfContent: {
    flex: 1,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    borderRadius: 4,
    padding: 40,
  },
  pdfContentInner: {
    paddingBottom: 40,
  },
  pdfHeaderSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF',
    paddingBottom: 16,
    marginBottom: 32,
  },
  pdfTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#007AFF',
  },
  pdfSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
  },
  pdfHeaderRight: {
    alignItems: 'flex-end',
  },
  pdfPatient: {
    fontWeight: '700',
  },
  pdfDate: {
    color: '#94A3B8',
  },
  pdfSection: {
    marginBottom: 32,
  },
  pdfSectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9F1C',
    paddingLeft: 12,
  },
  pdfSectionText: {
    marginBottom: 32,
    fontStyle: 'italic',
    color: '#475569',
  },
  pdfGrid: {
    flexDirection: 'row',
    gap: 32,
    marginBottom: 32,
  },
  pdfGridItem: {
    flex: 1,
  },
  pdfGridTitle: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: '#94A3B8',
    marginBottom: 8,
  },
  pdfMetricsList: {
    gap: 8,
  },
  pdfMetricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 4,
  },
  pdfMetricLabel: {
    fontSize: 12,
  },
  pdfMetricValue: {
    fontWeight: '700',
  },
  pdfGridText: {
    fontSize: 10,
    lineHeight: 14,
    color: '#64748B',
  },
  specialistCard: {
    marginTop: 48,
    padding: 24,
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  specialistInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  specialistAvatar: {
    width: 56,
    height: 56,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  specialistDetails: {
    flex: 1,
  },
  specialistLabel: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: '#007AFF',
    letterSpacing: 2,
  },
  specialistName: {
    fontSize: 13,
    fontWeight: '900',
    color: '#111827',
    marginTop: 4,
  },
  specialistStatus: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
    opacity: 0.6,
    marginTop: 2,
  },
  consultButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  consultButtonText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  pdfFooter: {
    marginTop: 80,
    paddingTop: 40,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    opacity: 0.5,
  },
  pdfFooterText: {
    fontSize: 9,
    fontWeight: '900',
  },
  pdfFooterSignature: {
    width: 96,
    height: 48,
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfFooterSignatureText: {
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 48,
  },
  dashboardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 40,
    paddingTop: 56,
    paddingHorizontal: 8,
  },
  dashboardTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -1,
  },
  dashboardSubtitle: {
    fontSize: 9,
    color: '#007AFF',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 6,
    marginTop: 8,
    fontStyle: 'italic',
  },
  errorCard: {
    backgroundColor: '#FEF2F2',
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  errorIcon: {
    fontSize: 20,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: '#EF4444',
    flex: 1,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 40,
  },
  actionCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 28,
    borderRadius: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(243, 244, 246, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconContainer: {
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    padding: 24,
    borderRadius: 32,
    marginBottom: 20,
  },
  actionIconContainerOrange: {
    backgroundColor: 'rgba(255, 159, 28, 0.1)',
  },
  actionIcon: {
    fontSize: 32,
  },
  actionTitle: {
    fontWeight: '900',
    fontSize: 13,
    color: '#111827',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  actionSubtitle: {
    fontSize: 9,
    fontWeight: '900',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.4,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 40,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#FAFAFA',
    marginBottom: 40,
  },
  summaryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  summaryCardTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  trendsBadge: {
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  trendsBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#007AFF',
  },
  summaryTextContainer: {
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
    padding: 24,
    borderRadius: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.1)',
  },
  summaryText: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '700',
    lineHeight: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  graphContainer: {
    marginTop: 32,
    position: 'relative',
    height: 180,
  },
  graphYLabel: {
    position: 'absolute',
    left: 0,
    top: 24,
    transform: [{ rotate: '-90deg' }],
    fontSize: 8,
    fontWeight: '900',
    color: '#D1D5DB',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  graphWrapper: {
    width: '100%',
  },
  graphSvg: {
    width: '100%',
    height: 'auto',
  },
  graphXLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    marginTop: 16,
  },
  graphXLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#D1D5DB',
    textTransform: 'uppercase',
  },
  historySection: {
    marginBottom: 56,
    paddingHorizontal: 8,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#111827',
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.4,
  },
  historyIcon: {
    fontSize: 20,
    color: '#D1D5DB',
  },
  historyList: {
    gap: 16,
  },
  historyCard: {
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
    justifyContent: 'space-between',
  },
  historyCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
    minWidth: 0,
  },
  historyCardIcon: {
    backgroundColor: '#007AFF',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  historyCardIconText: {
    fontSize: 24,
    color: '#fff',
  },
  historyCardInfo: {
    flex: 1,
    minWidth: 0,
  },
  historyCardTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#111827',
    maxWidth: 180,
  },
  historyCardDate: {
    fontSize: 9,
    fontWeight: '700',
    color: '#6B7280',
    opacity: 0.5,
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 2,
  },
  historyCardArrow: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyCardArrowIcon: {
    fontSize: 20,
    color: '#D1D5DB',
  },
  expertsSection: {
    paddingHorizontal: 8,
    marginTop: 16,
    gap: 32,
  },
  expertsButton: {
    width: '100%',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: 'rgba(0, 122, 255, 0.2)',
    padding: 28,
    borderRadius: 44,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  expertsButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expertsButtonLabel: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    opacity: 0.6,
  },
  expertsButtonTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  expertsButtonIcon: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  expertsButtonIconText: {
    fontSize: 24,
    color: '#fff',
  },
  expertsSubtitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 2,
    paddingHorizontal: 16,
    textAlign: 'center',
  },
  expertsList: {
    marginTop: 16,
  },
  expertsListContent: {
    gap: 16,
  },
  expertCard: {
    minWidth: 150,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#FAFAFA',
    alignItems: 'center',
  },
  expertCardAvatar: {
    width: 64,
    height: 64,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    marginBottom: 12,
  },
  expertCardName: {
    fontSize: 12,
    fontWeight: '900',
    color: '#111827',
    lineHeight: 16,
    marginBottom: 2,
  },
  expertCardRole: {
    fontSize: 8,
    fontWeight: '900',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  logoContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoPing: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 122, 255, 0.2)',
    borderRadius: 999,
    opacity: 0.2,
  },
  logoSvg: {
    position: 'relative',
    zIndex: 10,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    marginTop: 16,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
