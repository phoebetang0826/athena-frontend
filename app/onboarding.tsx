import { api } from '@/src/services/api';
import { ChildProfile } from '@/src/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const ONBOARDING_KEY = '@onboarding_completed';
const TOTAL_STEPS = 11;

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [isLoginMode, setIsLoginMode] = useState(false);
  const [enteredCode, setEnteredCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [profile, setProfile] = useState<Partial<ChildProfile>>({
    diagnosis: [],
    currentTherapies: [],
    goals: [],
  });

  const nextStep = () => {
    // If logging in, skip straight to verification after email
    if (isLoginMode && step === 4) {
      setStep(5);
    } else {
      setStep((s) => s + 1);
    }
  };

  const prevStep = () => {
    if (isLoginMode && step === 4) {
      setStep(0);
    } else if (isLoginMode && step === 5) {
      setStep(4);
    } else {
      setStep((s) => Math.max(0, s - 1));
    }
  };

  const updateProfile = (updates: Partial<ChildProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const toggleItem = (list: keyof ChildProfile, item: string) => {
    const current = (profile[list] as string[]) || [];
    if (current.includes(item)) {
      updateProfile({ [list]: current.filter((i) => i !== item) });
    } else {
      updateProfile({ [list]: [...current, item] });
    }
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return !!profile.parentName;
      case 2:
        return !!profile.relationship;
      case 3:
        return !!profile.name;
      case 4:
        return !!profile.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email);
      case 5:
        return enteredCode.length === 4;
      case 6:
        return !!profile.gender;
      case 7:
        return !!profile.age;
      case 8:
        return (profile.diagnosis?.length || 0) > 0;
      case 9:
        return !!profile.severity;
      case 10:
        return (profile.currentTherapies?.length || 0) > 0;
      case 11:
        return (profile.goals?.length || 0) > 0;
      default:
        return true;
    }
  };

  const handleSendCode = async () => {
    if (!profile.email) return;
    setIsLoading(true);
    try {
      await api.sendVerificationCode(profile.email);
      nextStep();
    } catch (error) {
      console.error('Error sending code:', error);
      // Continue anyway for now
      nextStep();
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginVerification = async () => {
    if (isLoginMode) {
      setIsLoading(true);
      try {
        const result = await api.verifyCode(profile.email || '', enteredCode);
        if (result.success && result.profile) {
          await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
          await api.saveProfile(result.profile);
          router.replace('/(tabs)/chat');
        }
      } catch (error) {
        console.error('Error verifying code:', error);
        // Mock login for now - remove in production
        const mockProfile: ChildProfile = {
          parentName: 'Alex Rivera',
          relationship: 'Mother',
          name: 'Sammy',
          email: profile.email || 'alex@example.com',
          gender: 'Boy',
          age: '6',
          diagnosis: ['ASD (Autism)'],
          severity: 'Moderate',
          currentTherapies: ['ABA', 'Speech Therapy'],
          goals: ['Understand Emotions', 'Community Support'],
        };
        await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
        await api.saveProfile(mockProfile);
        router.replace('/(tabs)/chat');
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsLoading(true);
      try {
        const result = await api.verifyCode(profile.email || '', enteredCode);
        if (result.success) {
          nextStep();
        }
      } catch (error) {
        console.error('Error verifying code:', error);
        // Continue anyway for now
        nextStep();
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleComplete = async () => {
    if (!isStepValid()) return;
    setIsLoading(true);
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      await api.saveProfile(profile as ChildProfile);
      router.replace('/(tabs)/chat');
    } catch (error) {
      console.error('Error saving profile:', error);
      // Continue anyway
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      router.replace('/(tabs)/chat');
    } finally {
      setIsLoading(false);
    }
  };

  const renderProgress = () => {
    if (step === 0 || isLoginMode) return null;
    const progress = (step / TOTAL_STEPS) * 100;
    return (
      <View style={styles.progressContainer}>
        <View style={styles.progressLabelContainer}>
          <Text style={styles.progressLabel}>Step {step}/{TOTAL_STEPS}</Text>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>
    );
  };

  const renderLanding = () => (
    <View style={styles.landingContainer}>
      <View style={styles.landingContent}>
        <Text style={styles.landingTitle}>Athena</Text>
        <View style={styles.imageContainer}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=400&h=600&auto=format&fit=crop',
            }}
            style={styles.landingImage}
            resizeMode="cover"
          />
          <View style={styles.imageOverlay} />
          <View style={styles.imageTextContainer}>
            <Text style={styles.imageText}>Decoding emotions, strengthening bonds.</Text>
          </View>
        </View>
        <Text style={styles.landingSubtitle}>Empowering your path.</Text>
        <Text style={styles.landingDescription}>
          A divine clinical assistant designed to help you understand your child's world.
        </Text>
      </View>

      <View style={styles.landingButtons}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => {
            setIsLoginMode(false);
            nextStep();
          }}>
          <Text style={styles.primaryButtonText}>Get Started</Text>
          <Text style={styles.arrowIcon}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => {
            setIsLoginMode(true);
            setStep(4);
          }}>
          <Text style={styles.secondaryButtonText}>I already have an account</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderParentNameStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.stepContent}>
        <Text style={styles.stepLabel}>Identity</Text>
        <Text style={styles.stepTitle}>How should we call you?</Text>
        <TextInput
          autoFocus
          style={styles.textInput}
          placeholder="Enter your name"
          placeholderTextColor="#D1D5DB"
          value={profile.parentName || ''}
          onChangeText={(text) => updateProfile({ parentName: text })}
        />
      </View>
      <TouchableOpacity
        style={[styles.continueButton, !isStepValid() && styles.continueButtonDisabled]}
        disabled={!isStepValid()}
        onPress={nextStep}>
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRelationshipStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>What is your relationship to your child?</Text>
        <View style={styles.optionsGrid}>
          {['Mother', 'Father', 'Guardian', 'Grandparent'].map((r) => (
            <TouchableOpacity
              key={r}
              style={[
                styles.optionButton,
                profile.relationship === r && styles.optionButtonSelected,
              ]}
              onPress={() => updateProfile({ relationship: r })}>
              <Text
                style={[
                  styles.optionButtonText,
                  profile.relationship === r && styles.optionButtonTextSelected,
                ]}>
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <TouchableOpacity
        style={[styles.continueButton, !isStepValid() && styles.continueButtonDisabled]}
        disabled={!isStepValid()}
        onPress={nextStep}>
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderChildNameStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.stepContent}>
        <Text style={styles.stepLabel}>Focus</Text>
        <Text style={styles.stepTitle}>Who are we supporting today?</Text>
        <TextInput
          autoFocus
          style={styles.textInput}
          placeholder="Child's Name"
          placeholderTextColor="#D1D5DB"
          value={profile.name || ''}
          onChangeText={(text) => updateProfile({ name: text })}
        />
      </View>
      <TouchableOpacity
        style={[styles.continueButton, !isStepValid() && styles.continueButtonDisabled]}
        disabled={!isStepValid()}
        onPress={nextStep}>
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmailStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.stepContent}>
        <Text style={styles.stepLabel}>Security</Text>
        <Text style={styles.stepTitle}>
          {isLoginMode ? 'Welcome back. Enter your email.' : 'What is your email address?'}
        </Text>
        <TextInput
          autoFocus
          style={styles.textInput}
          placeholder="your@email.com"
          placeholderTextColor="#D1D5DB"
          value={profile.email || ''}
          onChangeText={(text) => updateProfile({ email: text })}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Text style={styles.hintText}>We'll send a clinical verification code.</Text>
      </View>
      <TouchableOpacity
        style={[styles.continueButton, (!isStepValid() || isLoading) && styles.continueButtonDisabled]}
        disabled={!isStepValid() || isLoading}
        onPress={handleSendCode}>
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.continueButtonText}>Send Code</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderVerifyStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.stepContent}>
        <Text style={styles.stepLabel}>Verification</Text>
        <Text style={styles.stepTitle}>Check your inbox</Text>
        <Text style={styles.verifySubtext}>
          We sent a code to <Text style={styles.emailHighlight}>{profile.email}</Text>
        </Text>
        <TextInput
          autoFocus
          style={styles.codeInput}
          placeholder="0000"
          placeholderTextColor="#D1D5DB"
          value={enteredCode}
          onChangeText={(text) => setEnteredCode(text.replace(/\D/g, ''))}
          maxLength={4}
          keyboardType="number-pad"
        />
        <Pressable onPress={() => setEnteredCode('')}>
          <Text style={styles.resendText}>
            Didn't receive it? <Text style={styles.resendLink}>Resend</Text>
          </Text>
        </Pressable>
      </View>
      <TouchableOpacity
        style={[styles.continueButton, (!isStepValid() || isLoading) && styles.continueButtonDisabled]}
        disabled={!isStepValid() || isLoading}
        onPress={handleLoginVerification}>
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.continueButtonText}>
            {isLoginMode ? 'Log In' : 'Verify & Continue'}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderGenderStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>
          Is <Text style={styles.nameHighlight}>{profile.name}</Text> a boy or a girl?
        </Text>
        <View style={styles.genderGrid}>
          <Pressable
            style={[styles.genderOption, profile.gender === 'Boy' && styles.genderOptionSelected]}
            onPress={() => updateProfile({ gender: 'Boy' })}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?q=80&w=200&h=200&auto=format&fit=crop',
              }}
              style={[
                styles.genderImage,
                profile.gender === 'Boy' && styles.genderImageSelected,
              ]}
              resizeMode="cover"
            />
            <Text style={styles.genderLabel}>Boy</Text>
          </Pressable>
          <Pressable
            style={[styles.genderOption, profile.gender === 'Girl' && styles.genderOptionSelected]}
            onPress={() => updateProfile({ gender: 'Girl' })}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1544126592-807daf21565c?q=80&w=200&h=200&auto=format&fit=crop',
              }}
              style={[
                styles.genderImage,
                profile.gender === 'Girl' && styles.genderImageSelected,
              ]}
              resizeMode="cover"
            />
            <Text style={styles.genderLabel}>Girl</Text>
          </Pressable>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.continueButton, !isStepValid() && styles.continueButtonDisabled]}
        disabled={!isStepValid()}
        onPress={nextStep}>
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderAgeStep = () => {
    const ages: string[] = [];
    for (let i = 1; i <= 12; i++) {
      ages.push(i.toString());
    }
    ages.push('13+');

    return (
      <View style={styles.stepContainer}>
        <ScrollView style={styles.ageScrollView} contentContainerStyle={styles.ageScrollContent}>
          <Text style={styles.stepTitle}>
            How old is <Text style={styles.nameHighlight}>{profile.name}</Text>?
          </Text>
          <View style={styles.ageGrid}>
            {ages.map((age) => (
              <TouchableOpacity
                key={age}
                style={[
                  styles.ageButton,
                  profile.age === age && styles.ageButtonSelected,
                ]}
                onPress={() => updateProfile({ age })}>
                <Text
                  style={[
                    styles.ageButtonText,
                    profile.age === age && styles.ageButtonTextSelected,
                  ]}>
                  {age}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
        <TouchableOpacity
          style={[styles.continueButton, !isStepValid() && styles.continueButtonDisabled]}
          disabled={!isStepValid()}
          onPress={nextStep}>
          <Text style={styles.continueButtonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderDiagnosisStep = () => (
    <View style={styles.stepContainer}>
      <ScrollView style={styles.optionsScrollView} contentContainerStyle={styles.optionsScrollContent}>
        <Text style={styles.stepTitle}>
          What is <Text style={styles.nameHighlight}>{profile.name}</Text>'s diagnosis?
        </Text>
        <Text style={styles.stepSubtext}>Select one or more</Text>
        <View style={styles.optionsList}>
          {['ASD (Autism)', 'ADHD', 'Sensory Processing', 'Speech Delay', 'Searching for Answers'].map(
            (diag) => (
              <TouchableOpacity
                key={diag}
                style={[
                  styles.optionButton,
                  profile.diagnosis?.includes(diag) && styles.optionButtonSelected,
                ]}
                onPress={() => toggleItem('diagnosis', diag)}>
                <Text
                  style={[
                    styles.optionButtonText,
                    profile.diagnosis?.includes(diag) && styles.optionButtonTextSelected,
                  ]}>
                  {diag}
                </Text>
              </TouchableOpacity>
            ),
          )}
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.continueButton, !isStepValid() && styles.continueButtonDisabled]}
        disabled={!isStepValid()}
        onPress={nextStep}>
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSeverityStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>Support Level</Text>
        <View style={styles.severityList}>
          {[
            { label: 'Mild', desc: 'Needs some support' },
            { label: 'Moderate', desc: 'Needs substantial support' },
            { label: 'Severe', desc: 'Needs very significant support' },
          ].map((lvl) => (
            <TouchableOpacity
              key={lvl.label}
              style={[
                styles.severityButton,
                profile.severity === lvl.label && styles.severityButtonSelected,
              ]}
              onPress={() => updateProfile({ severity: lvl.label })}>
              <Text
                style={[
                  styles.severityLabel,
                  profile.severity === lvl.label && styles.severityLabelSelected,
                ]}>
                {lvl.label}
              </Text>
              <Text
                style={[
                  styles.severityDesc,
                  profile.severity === lvl.label && styles.severityDescSelected,
                ]}>
                {lvl.desc}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <TouchableOpacity
        style={[styles.continueButton, !isStepValid() && styles.continueButtonDisabled]}
        disabled={!isStepValid()}
        onPress={nextStep}>
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTherapyStep = () => (
    <View style={styles.stepContainer}>
      <ScrollView style={styles.optionsScrollView} contentContainerStyle={styles.optionsScrollContent}>
        <Text style={styles.stepTitle}>Current therapies?</Text>
        <View style={styles.optionsList}>
          {['ABA', 'Speech Therapy', 'OT', 'Social Skills', 'Music Therapy', 'None yet'].map(
            (therapy) => (
              <TouchableOpacity
                key={therapy}
                style={[
                  styles.optionButton,
                  profile.currentTherapies?.includes(therapy) && styles.optionButtonSelected,
                ]}
                onPress={() => toggleItem('currentTherapies', therapy)}>
                <Text
                  style={[
                    styles.optionButtonText,
                    profile.currentTherapies?.includes(therapy) && styles.optionButtonTextSelected,
                  ]}>
                  {therapy}
                </Text>
              </TouchableOpacity>
            ),
          )}
        </View>
      </ScrollView>
      <TouchableOpacity
        style={[styles.continueButton, !isStepValid() && styles.continueButtonDisabled]}
        disabled={!isStepValid()}
        onPress={nextStep}>
        <Text style={styles.continueButtonText}>Continue</Text>
      </TouchableOpacity>
    </View>
  );

  const renderGoalsStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.stepContent}>
        <Text style={styles.stepTitle}>Main goal?</Text>
        <View style={styles.goalsList}>
          {[
            { label: 'Community Support', icon: '💛' },
            { label: 'Emotion Analysis', icon: '📸' },
            { label: 'Find Specialists', icon: '🏥' },
          ].map((goal) => (
            <TouchableOpacity
              key={goal.label}
              style={[
                styles.goalButton,
                profile.goals?.includes(goal.label) && styles.goalButtonSelected,
              ]}
              onPress={() => toggleItem('goals', goal.label)}>
              <Text style={styles.goalIcon}>{goal.icon}</Text>
              <Text
                style={[
                  styles.goalLabel,
                  profile.goals?.includes(goal.label) && styles.goalLabelSelected,
                ]}>
                {goal.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <TouchableOpacity
        style={[styles.continueButton, (!isStepValid() || isLoading) && styles.continueButtonDisabled]}
        disabled={!isStepValid() || isLoading}
        onPress={handleComplete}>
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.continueButtonText}>Enter Athena</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {step > 0 && (
        <TouchableOpacity style={styles.backButton} onPress={prevStep}>
          <Text style={styles.backButtonIcon}>←</Text>
        </TouchableOpacity>
      )}
      {renderProgress()}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {step === 0 && renderLanding()}
        {step === 1 && renderParentNameStep()}
        {step === 2 && renderRelationshipStep()}
        {step === 3 && renderChildNameStep()}
        {step === 4 && renderEmailStep()}
        {step === 5 && renderVerifyStep()}
        {step === 6 && renderGenderStep()}
        {step === 7 && renderAgeStep()}
        {step === 8 && renderDiagnosisStep()}
        {step === 9 && renderSeverityStep()}
        {step === 10 && renderTherapyStep()}
        {step === 11 && renderGoalsStep()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  backButton: {
    position: 'absolute',
    left: 24,
    top: 56,
    zIndex: 50,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
  },
  backButtonIcon: {
    fontSize: 20,
    color: '#6B7280',
  },
  progressContainer: {
    paddingHorizontal: 32,
    paddingTop: 48,
  },
  progressLabelContainer: {
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#9CA3AF',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  progressBar: {
    height: 6,
    width: '100%',
    backgroundColor: '#F3F4F6',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  landingContainer: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 32,
    paddingTop: 80,
  },
  landingContent: {
    alignItems: 'center',
    width: '100%',
  },
  landingTitle: {
    fontSize: 48,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 32,
    letterSpacing: -1,
  },
  imageContainer: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 40,
    position: 'relative',
    overflow: 'hidden',
  },
  landingImage: {
    width: '100%',
    height: 280,
    borderRadius: 32,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  imageTextContainer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
  },
  imageText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  landingSubtitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#111827',
    lineHeight: 28,
    marginBottom: 16,
    paddingHorizontal: 16,
    textAlign: 'center',
  },
  landingDescription: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '700',
    paddingHorizontal: 32,
    lineHeight: 20,
    marginBottom: 40,
    textAlign: 'center',
  },
  landingButtons: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#007AFF',
    paddingVertical: 24,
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
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
  },
  arrowIcon: {
    fontSize: 20,
    color: '#fff',
  },
  secondaryButton: {
    width: '100%',
    backgroundColor: '#fff',
    paddingVertical: 24,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  secondaryButtonText: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  stepContainer: {
    flex: 1,
    padding: 32,
    paddingTop: 48,
  },
  stepContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 16,
  },
  stepTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 48,
    textAlign: 'center',
  },
  stepSubtext: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 32,
  },
  textInput: {
    width: '100%',
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
    textAlign: 'center',
    fontSize: 30,
    fontWeight: '900',
    color: '#111827',
    paddingVertical: 16,
    backgroundColor: 'transparent',
  },
  codeInput: {
    width: '100%',
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
    textAlign: 'center',
    fontSize: 60,
    fontWeight: '900',
    color: '#007AFF',
    paddingVertical: 16,
    letterSpacing: 8,
    backgroundColor: 'transparent',
  },
  hintText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 24,
    opacity: 0.6,
  },
  verifySubtext: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6B7280',
    marginBottom: 48,
    textAlign: 'center',
  },
  emailHighlight: {
    color: '#007AFF',
  },
  resendText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 40,
    opacity: 0.4,
    textAlign: 'center',
  },
  resendLink: {
    color: '#007AFF',
  },
  nameHighlight: {
    color: '#FF6B6B',
  },
  optionsGrid: {
    width: '100%',
    gap: 12,
  },
  optionsList: {
    width: '100%',
    gap: 12,
  },
  optionButton: {
    width: '100%',
    paddingVertical: 20,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#F3F4F6',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  optionButtonSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  optionButtonText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#111827',
    textAlign: 'center',
  },
  optionButtonTextSelected: {
    color: '#fff',
  },
  continueButton: {
    width: '100%',
    backgroundColor: '#007AFF',
    paddingVertical: 24,
    borderRadius: 32,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  genderGrid: {
    flexDirection: 'row',
    gap: 24,
    width: '100%',
    maxWidth: 400,
  },
  genderOption: {
    flex: 1,
    alignItems: 'center',
    gap: 16,
    opacity: 0.4,
  },
  genderOptionSelected: {
    opacity: 1,
  },
  genderImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#fff',
  },
  genderImageSelected: {
    borderColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
  genderLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: '#111827',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  ageScrollView: {
    flex: 1,
  },
  ageScrollContent: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  ageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    width: '100%',
    maxHeight: 400,
  },
  ageButton: {
    flex: 1,
    minWidth: '30%',
    paddingVertical: 24,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#F3F4F6',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  ageButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  ageButtonText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
    textAlign: 'center',
  },
  ageButtonTextSelected: {
    color: '#fff',
  },
  optionsScrollView: {
    flex: 1,
  },
  optionsScrollContent: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  severityList: {
    width: '100%',
    gap: 16,
  },
  severityButton: {
    width: '100%',
    padding: 24,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#F3F4F6',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    alignItems: 'center',
  },
  severityButtonSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
  },
  severityLabel: {
    fontSize: 20,
    fontWeight: '900',
    color: '#111827',
  },
  severityLabelSelected: {
    color: '#fff',
  },
  severityDesc: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    marginTop: 4,
    opacity: 0.6,
  },
  severityDescSelected: {
    color: '#fff',
    opacity: 0.6,
  },
  goalsList: {
    width: '100%',
    gap: 16,
  },
  goalButton: {
    width: '100%',
    padding: 24,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#F3F4F6',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  goalButtonSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  goalIcon: {
    fontSize: 24,
  },
  goalLabel: {
    fontSize: 16,
    fontWeight: '900',
    color: '#111827',
  },
  goalLabelSelected: {
    color: '#fff',
  },
});
