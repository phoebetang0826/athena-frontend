import { api } from '@/src/services/api';
import { MemoryItem, Message } from '@/src/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Circle, Defs, LinearGradient, Path, Stop, Svg } from 'react-native-svg';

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

export default function ChatScreen() {
  const [childName, setChildName] = useState('Sammy');
  const ATHENA_SLOGAN = `Understanding ${childName}, together ✨`;
  const [view, setView] = useState<'active' | 'memory'>('active');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Hello. I've been reflecting on ${childName}'s week. I'm here to listen and help you decode his needs today. How is he feeling?`,
      sender: 'nomi',
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
    },
  ]);

  const [memoryBank] = useState<MemoryItem[]>([
    {
      id: 'm1',
      title: `Sensory: ${childName}`,
      date: 'Yesterday',
      text: `${childName} managed the swings for 10 minutes without sensory distress.`,
      category: 'Sensory',
    },
    {
      id: 'm2',
      title: 'Routine: Morning Ritual',
      date: 'Oct 24',
      text: `The visual schedule helped ${childName} transition to the car independently.`,
      category: 'Routine',
    },
    {
      id: 'm3',
      title: 'Food: New Fruits',
      date: 'Oct 22',
      text: `${childName} accepted a slice of orange today. A golden milestone!`,
      category: 'Food',
    },
    {
      id: 'm4',
      title: 'Clinic: Speech Win',
      date: 'Oct 20',
      text: `${childName} used two new words during his session today.`,
      category: 'School',
    },
  ]);

  const [inputValue, setInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadChildName();
  }, []);

  useEffect(() => {
    if (scrollRef.current && view === 'active') {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, isTyping, view]);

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

  const handleSend = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentInput = inputValue;
    setInputValue('');
    setIsTyping(true);

    try {
      const result = await api.chat(currentInput, childName);
      const nomiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: result.response || `I'm here to support you and ${childName}.`,
        sender: 'nomi',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, nomiMsg]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: `I apologize, but I'm having trouble connecting right now. Please try again.`,
        sender: 'nomi',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const filteredMemory = useMemo(() => {
    if (!searchQuery) return memoryBank;
    const lowQuery = searchQuery.toLowerCase();
    return memoryBank.filter(
      (m) =>
        m.title.toLowerCase().includes(lowQuery) ||
        m.text.toLowerCase().includes(lowQuery) ||
        m.category.toLowerCase().includes(lowQuery),
    );
  }, [searchQuery, memoryBank]);

  const highlightText = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <Text key={i} style={styles.highlightText}>
          {part}
        </Text>
      ) : (
        part
      ),
    );
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const quickChips = [`${childName} is stimming`, 'Bath time strategy', 'Morning report'];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.viewToggle, view === 'memory' && styles.viewToggleActive]}
          onPress={() => setView(view === 'memory' ? 'active' : 'memory')}>
          <Text style={styles.viewToggleIcon}>{view === 'memory' ? '💬' : '📖'}</Text>
          <Text style={[styles.viewToggleText, view === 'memory' && styles.viewToggleTextActive]}>
            {view === 'memory' ? 'Chat' : 'Insights'}
          </Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Athena</Text>
          <Text style={styles.headerSubtitle}>{ATHENA_SLOGAN}</Text>
        </View>

        <View style={styles.headerLogo}>
          <AthenaLogo size={32} animated={false} />
        </View>
      </View>

      <View style={styles.content}>
        {view === 'active' ? (
          <ScrollView
            ref={scrollRef}
            style={styles.messagesScroll}
            contentContainerStyle={styles.messagesContent}>
            <View style={styles.welcomeSection}>
              <View style={styles.welcomeLogoContainer}>
                <AthenaLogo size={80} />
              </View>
              <Text style={styles.welcomeText}>{ATHENA_SLOGAN}</Text>
            </View>

            {messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.messageRow,
                  msg.sender === 'user' && styles.messageRowUser,
                ]}>
                {msg.sender === 'nomi' && (
                  <View style={styles.avatarContainer}>
                    <AthenaLogo size={40} animated={false} />
                  </View>
                )}
                <View
                  style={[
                    styles.messageBubbleContainer,
                    msg.sender === 'user' && styles.messageBubbleContainerUser,
                  ]}>
                  <View
                    style={[
                      styles.messageBubble,
                      msg.sender === 'nomi' && styles.messageBubbleNomi,
                      msg.sender === 'user' && styles.messageBubbleUser,
                    ]}>
                    <Text
                      style={[
                        styles.messageText,
                        msg.sender === 'user' && styles.messageTextUser,
                      ]}>
                      {msg.text}
                    </Text>
                  </View>
                  <Text style={styles.messageTime}>{formatTime(msg.timestamp)}</Text>
                </View>
                {msg.sender === 'user' && (
                  <View style={styles.userAvatar}>
                    <Text style={styles.userAvatarText}>ME</Text>
                  </View>
                )}
              </View>
            ))}

            {isTyping && (
              <View style={styles.typingIndicator}>
                <View style={styles.avatarContainer}>
                  <AthenaLogo size={20} />
                </View>
                <View style={styles.typingBubble}>
                  <Text style={styles.typingText}>Athena is responding...</Text>
                </View>
              </View>
            )}
          </ScrollView>
        ) : (
          <ScrollView style={styles.memoryScroll} contentContainerStyle={styles.memoryContent}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.tagsScroll}
              contentContainerStyle={styles.tagsContent}>
              {['All', 'Sensory', 'Routine', 'Food', 'School'].map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tagButton,
                    (searchQuery === tag || (tag === 'All' && !searchQuery)) &&
                      styles.tagButtonActive,
                  ]}
                  onPress={() => setSearchQuery(tag === 'All' ? '' : tag)}>
                  <Text
                    style={[
                      styles.tagText,
                      (searchQuery === tag || (tag === 'All' && !searchQuery)) &&
                        styles.tagTextActive,
                    ]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.memoryList}>
              {filteredMemory.map((item) => (
                <Pressable key={item.id} style={styles.memoryCard}>
                  <View style={styles.memoryCardHeader}>
                    <View style={styles.memoryCardTitleRow}>
                      <AthenaLogo size={16} animated={false} />
                      <Text style={styles.memoryCardTitle}>
                        {highlightText(item.title, searchQuery)}
                      </Text>
                    </View>
                    <View style={styles.memoryCardDate}>
                      <Text style={styles.memoryCardDateText}>{item.date}</Text>
                    </View>
                  </View>
                  <Text style={styles.memoryCardText}>
                    {highlightText(item.text, searchQuery)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      {view === 'active' && (
        <View style={styles.inputContainer}>
          {!isTyping && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipsScroll}
              contentContainerStyle={styles.chipsContent}>
              {quickChips.map((chip) => (
                <TouchableOpacity
                  key={chip}
                  style={styles.chip}
                  onPress={() => setInputValue(chip)}>
                  <Text style={styles.chipText}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          <View style={styles.inputRow}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder={`How is ${childName} doing?`}
                placeholderTextColor="#9CA3AF"
                value={inputValue}
                onChangeText={setInputValue}
                multiline
                editable={!isTyping}
              />
              <TouchableOpacity style={styles.micButton}>
                <Text style={styles.micIcon}>🎤</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.sendButton, isTyping && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={isTyping || !inputValue.trim()}>
              {isTyping ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.sendIcon}>➤</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 122, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  viewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
  },
  viewToggleActive: {
    backgroundColor: '#007AFF',
  },
  viewToggleIcon: {
    fontSize: 20,
  },
  viewToggleText: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#007AFF',
  },
  viewToggleTextActive: {
    color: '#fff',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 9,
    color: '#6B7280',
    fontWeight: '700',
    marginTop: 2,
    fontStyle: 'italic',
    opacity: 0.7,
  },
  headerLogo: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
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
  content: {
    flex: 1,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 160,
    gap: 24,
  },
  welcomeSection: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  welcomeLogoContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 40,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.05)',
    marginBottom: 16,
  },
  welcomeText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 3,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  messageBubbleContainer: {
    maxWidth: '80%',
    alignItems: 'flex-start',
    gap: 4,
  },
  messageBubbleContainerUser: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    padding: 16,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  messageBubbleNomi: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 0,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.1)',
  },
  messageBubbleUser: {
    backgroundColor: '#007AFF',
    borderTopRightRadius: 0,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#111827',
  },
  messageTextUser: {
    color: '#fff',
    fontWeight: '500',
  },
  messageTime: {
    fontSize: 9,
    color: '#9CA3AF',
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    paddingHorizontal: 8,
    opacity: 0.6,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  userAvatarText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#007AFF',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: 8,
  },
  typingBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 122, 255, 0.05)',
  },
  typingText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#007AFF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  memoryScroll: {
    flex: 1,
  },
  memoryContent: {
    padding: 16,
    gap: 16,
  },
  tagsScroll: {
    marginBottom: 16,
  },
  tagsContent: {
    gap: 8,
    paddingBottom: 8,
  },
  tagButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  tagButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  tagText: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
    color: '#6B7280',
  },
  tagTextActive: {
    color: '#fff',
  },
  memoryList: {
    gap: 16,
  },
  memoryCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#FAFAFA',
  },
  memoryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  memoryCardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  memoryCardTitle: {
    fontWeight: '900',
    color: '#111827',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: -0.5,
    flex: 1,
  },
  memoryCardDate: {
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  memoryCardDateText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  memoryCardText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    fontWeight: '500',
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(0, 122, 255, 0.2)',
  },
  highlightText: {
    backgroundColor: 'rgba(255, 159, 28, 0.2)',
    color: '#FF9F1C',
    fontWeight: '700',
    borderRadius: 2,
    paddingHorizontal: 2,
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 112,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#FAFAFA',
  },
  chipsScroll: {
    marginBottom: 16,
  },
  chipsContent: {
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  chipText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: 28,
    paddingVertical: 12,
    minHeight: 56,
  },
  textInput: {
    flex: 1,
    backgroundColor: 'transparent',
    color: '#111827',
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: 0,
    maxHeight: 100,
  },
  micButton: {
    padding: 8,
  },
  micIcon: {
    fontSize: 24,
    color: '#D1D5DB',
  },
  sendButton: {
    width: 60,
    height: 60,
    backgroundColor: '#007AFF',
    borderRadius: 28,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendIcon: {
    fontSize: 30,
    color: '#fff',
    fontWeight: 'bold',
  },
});
