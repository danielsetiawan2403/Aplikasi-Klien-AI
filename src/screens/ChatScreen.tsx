import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AVAILABLE_MODELS, ModelOption } from '../constants/models';
import { Message } from '../types/chat';
import { getMessagesByThread, saveMessage } from '../db/database';
import { sendPromptToAI } from '../services/aiClient';
import MarkdownMessage from '../components/MarkdownMessage';

interface ChatScreenProps {
  threadId: string;
  onOpenSettings?: () => void;
  onOpenThreads?: () => void;
  onNewThread?: () => void;
  onMessagesChanged?: () => void;
}

export default function ChatScreen({
  threadId,
  onOpenSettings,
  onOpenThreads,
  onNewThread,
  onMessagesChanged,
}: ChatScreenProps) {
  const [selectedModel, setSelectedModel] = useState<ModelOption>(AVAILABLE_MODELS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const flatListRef = useRef<FlatList<Message>>(null);
  const activeThreadIdRef = useRef(threadId);

  useEffect(() => {
    activeThreadIdRef.current = threadId;
    const history = getMessagesByThread(threadId);
    setMessages(history);
  }, [threadId]);

  const handleSend = async () => {
    const trimmed = inputText.trim();
    if (!trimmed || isLoading) return;

    const currentThreadId = threadId;
    const now = Date.now();
    const userMsg: Message = {
      id: `msg_${now}_user`,
      threadId: currentThreadId,
      role: 'user',
      content: trimmed,
      model: selectedModel.id,
      createdAt: now,
    };

    // 1. Simpan & tampilkan pesan user segera (Optimistic UI)
    saveMessage(userMsg);
    onMessagesChanged?.();
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputText('');
    setIsLoading(true);

    try {
      // Siapkan konteks riwayat percakapan untuk dikirim ke model
      const contextPayload = updatedMessages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        }));

      // 2. Panggil API AI sesuai provider yang dipilih
      const replyText = await sendPromptToAI(
        selectedModel.provider,
        selectedModel.id,
        contextPayload
      );

      const aiMsg: Message = {
        id: `msg_${Date.now()}_ai`,
        threadId: currentThreadId,
        role: 'assistant',
        content: replyText,
        model: selectedModel.id,
        createdAt: Date.now(),
      };

      // 3. Simpan balasan AI ke SQLite & perbarui state
      saveMessage(aiMsg);
      onMessagesChanged?.();

      if (activeThreadIdRef.current === currentThreadId) {
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat menghubungi AI.';

      if (errorMessage.includes('belum diatur') && onOpenSettings) {
        Alert.alert('API Key Belum Diatur', errorMessage, [
          { text: 'Nanti', style: 'cancel' },
          { text: 'Atur API Key', onPress: onOpenSettings },
        ]);
      } else {
        Alert.alert('Gagal Mengirim', errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessageItem = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View
        style={[
          styles.bubbleContainer,
          isUser ? styles.userContainer : styles.aiContainer,
        ]}
      >
        {!isUser && <Text style={styles.modelBadge}>{item.model}</Text>}
        <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
          {isUser ? (
            <Text style={[styles.messageText, styles.userText]} selectable>
              {item.content}
            </Text>
          ) : (
            <MarkdownMessage content={item.content} />
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      {/* Header & Pemilih Model */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.titleBlock}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Multi-Model AI
            </Text>
            <Text style={styles.watermarkSubtitle} numberOfLines={1}>
              Developed by Daniel Setiawan
            </Text>
          </View>
          <View style={styles.headerActions}>
            {onOpenThreads && (
              <TouchableOpacity
                onPress={onOpenThreads}
                style={styles.headerBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.headerBtnText}>Riwayat</Text>
              </TouchableOpacity>
            )}
            {onNewThread && (
              <TouchableOpacity
                onPress={onNewThread}
                style={styles.headerBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.headerBtnText}>+ Baru</Text>
              </TouchableOpacity>
            )}
            {onOpenSettings && (
              <TouchableOpacity
                onPress={onOpenSettings}
                style={styles.settingsBtn}
                activeOpacity={0.7}
              >
                <Text style={styles.settingsBtnText}>API Keys</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.modelSelector}
        >
          {AVAILABLE_MODELS.map((model) => {
            const isSelected = model.id === selectedModel.id;
            return (
              <TouchableOpacity
                key={model.id}
                onPress={() => setSelectedModel(model)}
                style={[styles.modelPill, isSelected && styles.modelPillActive]}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.modelPillText,
                    isSelected && styles.modelPillTextActive,
                  ]}
                >
                  {model.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Daftar Pesan & Input */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessageItem}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            if (messages.length > 0) {
              flatListRef.current?.scrollToEnd({ animated: true });
            }
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>Mulai Percakapan AI</Text>
              <Text style={styles.emptyText}>
                Pilih model di atas ({selectedModel.label}) dan kirim pertanyaan pertama
                Anda.
              </Text>
              {onOpenSettings && (
                <TouchableOpacity
                  onPress={onOpenSettings}
                  style={styles.emptyActionBtn}
                  activeOpacity={0.75}
                >
                  <Text style={styles.emptyActionText}>Atur API Key (BYOK)</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />

        {isLoading && (
          <View style={styles.loadingBar}>
            <ActivityIndicator size="small" color="#2563EB" />
            <Text style={styles.loadingText}>
              {selectedModel.label} sedang berpikir...
            </Text>
          </View>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder={`Tanya ${selectedModel.label}...`}
            placeholderTextColor="#9CA3AF"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={4000}
            editable={!isLoading}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
            style={[
              styles.sendButton,
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
            ]}
            activeOpacity={0.8}
          >
            <Text style={styles.sendButtonText}>Kirim</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  titleBlock: { flex: 1, minWidth: 0 },
  headerTitle: { fontSize: 15.5, fontWeight: '700', color: '#111827' },
  watermarkSubtitle: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '500',
    marginTop: 1,
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  headerBtn: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  headerBtnText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  settingsBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },
  settingsBtnText: { fontSize: 12, fontWeight: '600', color: '#1D4ED8' },
  modelSelector: { flexDirection: 'row', gap: 8, paddingRight: 8 },
  modelPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modelPillActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  modelPillText: { fontSize: 12, fontWeight: '600', color: '#4B5563' },
  modelPillTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, paddingBottom: 24, flexGrow: 1 },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 6,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyActionBtn: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  emptyActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
  bubbleContainer: { marginBottom: 14, maxWidth: '88%' },
  userContainer: { alignSelf: 'flex-end' },
  aiContainer: { alignSelf: 'flex-start', width: '88%' },
  modelBadge: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
    marginLeft: 4,
    fontWeight: '500',
  },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  userBubble: { backgroundColor: '#2563EB', borderBottomRightRadius: 4 },
  aiBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: { fontSize: 15, lineHeight: 21 },
  userText: { color: '#FFFFFF' },
  loadingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  loadingText: { fontSize: 13, color: '#6B7280' },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    color: '#111827',
  },
  sendButton: {
    backgroundColor: '#2563EB',
    borderRadius: 20,
    paddingHorizontal: 18,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: { backgroundColor: '#93C5FD' },
  sendButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
