import React from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Thread } from '../types/chat';

interface ThreadDrawerModalProps {
  visible: boolean;
  threads: Thread[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onCreateThread: () => void;
  onDeleteThread: (threadId: string) => void;
  onClose: () => void;
}

function formatUpdatedAt(timestamp: number): string {
  const date = new Date(timestamp);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function ThreadDrawerModal({
  visible,
  threads,
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
  onClose,
}: ThreadDrawerModalProps) {
  const confirmDelete = (thread: Thread) => {
    Alert.alert(
      'Hapus Riwayat',
      `Hapus percakapan "${thread.title}" beserta seluruh pesannya?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => onDeleteThread(thread.id),
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Riwayat Percakapan</Text>
            <Text style={styles.headerSubtitle}>Tersimpan lokal di SQLite</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
            <Text style={styles.closeBtnText}>Tutup</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.topAction}>
          <TouchableOpacity
            onPress={() => {
              onCreateThread();
              onClose();
            }}
            style={styles.newChatBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.newChatBtnText}>+ Percakapan Baru</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={threads}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isActive = item.id === activeThreadId;
            return (
              <View style={[styles.threadRow, isActive && styles.threadRowActive]}>
                <TouchableOpacity
                  style={styles.threadMain}
                  onPress={() => {
                    onSelectThread(item.id);
                    onClose();
                  }}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[styles.threadTitle, isActive && styles.threadTitleActive]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.threadTime}>{formatUpdatedAt(item.updatedAt)}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => confirmDelete(item)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.deleteBtnText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Belum ada riwayat percakapan.</Text>
            </View>
          }
        />

        <View style={styles.footer}>
          <Text style={styles.watermark}>Developed by Daniel Setiawan</Text>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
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
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  closeBtnText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  topAction: { padding: 16, paddingBottom: 8 },
  newChatBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  newChatBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  listContent: { padding: 16, paddingTop: 8, gap: 10 },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  threadRowActive: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  threadMain: { flex: 1 },
  threadTitle: { fontSize: 14.5, fontWeight: '600', color: '#111827', marginBottom: 3 },
  threadTitleActive: { color: '#1D4ED8' },
  threadTime: { fontSize: 11.5, color: '#6B7280' },
  deleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
  },
  deleteBtnText: { color: '#DC2626', fontSize: 12, fontWeight: '600' },
  emptyBox: { paddingVertical: 48, alignItems: 'center' },
  emptyText: { color: '#9CA3AF', fontSize: 14 },
  footer: {
    paddingVertical: 10,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  watermark: { fontSize: 11, color: '#9CA3AF', fontWeight: '500' },
});
