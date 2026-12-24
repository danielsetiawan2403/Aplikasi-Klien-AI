import React, { useEffect, useState } from 'react';
import {
  Alert,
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
import { PROVIDERS } from '../constants/models';
import { AIProvider } from '../types/chat';
import { deleteApiKey, hasApiKey, saveApiKey } from '../services/keyStorage';

interface SettingsScreenProps {
  onClose: () => void;
}

export default function SettingsScreen({ onClose }: SettingsScreenProps) {
  const [savedStatus, setSavedStatus] = useState<Record<AIProvider, boolean>>({
    openai: false,
    anthropic: false,
    google: false,
  });
  const [inputs, setInputs] = useState<Record<AIProvider, string>>({
    openai: '',
    anthropic: '',
    google: '',
  });
  const [revealed, setRevealed] = useState<Record<AIProvider, boolean>>({
    openai: false,
    anthropic: false,
    google: false,
  });
  const [savingProvider, setSavingProvider] = useState<AIProvider | null>(null);

  const refreshStatus = async () => {
    const [openai, anthropic, google] = await Promise.all([
      hasApiKey('openai'),
      hasApiKey('anthropic'),
      hasApiKey('google'),
    ]);
    setSavedStatus({ openai, anthropic, google });
  };

  useEffect(() => {
    refreshStatus();
  }, []);

  const handleSave = async (provider: AIProvider, label: string) => {
    const value = inputs[provider].trim();
    if (!value) {
      Alert.alert('API Key Kosong', `Masukkan API Key untuk ${label} terlebih dahulu.`);
      return;
    }

    try {
      setSavingProvider(provider);
      await saveApiKey(provider, value);
      setInputs((prev) => ({ ...prev, [provider]: '' }));
      setRevealed((prev) => ({ ...prev, [provider]: false }));
      await refreshStatus();
      Alert.alert('Berhasil', `API Key ${label} disimpan secara terenkripsi di perangkat.`);
    } catch {
      Alert.alert('Gagal Menyimpan', `Tidak dapat menyimpan API Key ${label}.`);
    } finally {
      setSavingProvider(null);
    }
  };

  const handleDelete = (provider: AIProvider, label: string) => {
    Alert.alert(
      'Hapus API Key',
      `Hapus API Key ${label} dari penyimpanan aman perangkat?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            await deleteApiKey(provider);
            await refreshStatus();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Pengaturan API Keys</Text>
          <Text style={styles.headerSubtitle}>BYOK • Enkripsi OS Keystore / Keychain</Text>
        </View>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
          <Text style={styles.closeBtnText}>Selesai</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.infoBanner}>
            <Text style={styles.infoTitle}>Privasi & Keamanan Kunci</Text>
            <Text style={styles.infoBody}>
              API Key disimpan secara lokal dan terenkripsi menggunakan Expo SecureStore,
              tidak pernah dikirim ke server perantara, dan langsung menghubungi endpoint
              resmi masing-masing provider AI.
            </Text>
          </View>

          {PROVIDERS.map((provider) => {
            const isSaved = savedStatus[provider.id];
            const isSaving = savingProvider === provider.id;
            const inputVal = inputs[provider.id];

            return (
              <View key={provider.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.providerName}>{provider.name}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      isSaved ? styles.statusSaved : styles.statusEmpty,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        isSaved ? styles.statusTextSaved : styles.statusTextEmpty,
                      ]}
                    >
                      {isSaved ? 'Tersimpan' : 'Belum diatur'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.hint}>{provider.hint}</Text>

                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    placeholder={
                      isSaved
                        ? 'Masukkan kunci baru untuk mengganti...'
                        : provider.placeholder
                    }
                    placeholderTextColor="#9CA3AF"
                    value={inputVal}
                    onChangeText={(text) =>
                      setInputs((prev) => ({ ...prev, [provider.id]: text }))
                    }
                    secureTextEntry={!revealed[provider.id]}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isSaving}
                  />
                  <TouchableOpacity
                    style={styles.toggleBtn}
                    onPress={() =>
                      setRevealed((prev) => ({
                        ...prev,
                        [provider.id]: !prev[provider.id],
                      }))
                    }
                    activeOpacity={0.7}
                  >
                    <Text style={styles.toggleBtnText}>
                      {revealed[provider.id] ? 'Sembunyi' : 'Lihat'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[
                      styles.saveBtn,
                      (!inputVal.trim() || isSaving) && styles.saveBtnDisabled,
                    ]}
                    disabled={!inputVal.trim() || isSaving}
                    onPress={() => handleSave(provider.id, provider.name)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.saveBtnText}>
                      {isSaving ? 'Menyimpan...' : isSaved ? 'Perbarui Key' : 'Simpan Key'}
                    </Text>
                  </TouchableOpacity>

                  {isSaved && (
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => handleDelete(provider.id, provider.name)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.deleteBtnText}>Hapus</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}

          <View style={styles.watermarkFooter}>
            <Text style={styles.watermarkText}>Developed by Daniel Setiawan</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  headerSubtitle: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  closeBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  closeBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  infoBanner: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 12,
    padding: 14,
  },
  infoTitle: { fontSize: 13, fontWeight: '700', color: '#1E40AF', marginBottom: 4 },
  infoBody: { fontSize: 12.5, lineHeight: 18, color: '#1E3A8A' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  providerName: { fontSize: 15, fontWeight: '700', color: '#111827' },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusSaved: { backgroundColor: '#DCFCE7' },
  statusEmpty: { backgroundColor: '#F3F4F6' },
  statusText: { fontSize: 11, fontWeight: '600' },
  statusTextSaved: { color: '#166534' },
  statusTextEmpty: { color: '#6B7280' },
  hint: { fontSize: 12, color: '#6B7280', marginBottom: 10 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  input: {
    flex: 1,
    height: 42,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  toggleBtn: {
    height: 42,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  toggleBtnText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  actionsRow: { flexDirection: 'row', gap: 8 },
  saveBtn: {
    flex: 1,
    height: 40,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnDisabled: { backgroundColor: '#93C5FD' },
  saveBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  deleteBtn: {
    height: 40,
    paddingHorizontal: 14,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtnText: { color: '#DC2626', fontSize: 13, fontWeight: '600' },
  watermarkFooter: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  watermarkText: {
    fontSize: 11.5,
    color: '#9CA3AF',
    fontWeight: '500',
    letterSpacing: 0.2,
  },
});
