import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createThread, deleteThread, getThreads, initDatabase } from './src/db/database';
import { Thread } from './src/types/chat';
import ChatScreen from './src/screens/ChatScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ThreadDrawerModal from './src/components/ThreadDrawerModal';

export default function App() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showThreads, setShowThreads] = useState(false);

  const reloadThreads = useCallback(() => {
    const list = getThreads();
    setThreads(list);
    return list;
  }, []);

  useEffect(() => {
    initDatabase();
    const existing = getThreads();
    if (existing.length > 0) {
      setThreads(existing);
      setActiveThreadId(existing[0].id);
    } else {
      const initial = createThread();
      setThreads([initial]);
      setActiveThreadId(initial.id);
    }
  }, []);

  const handleCreateThread = () => {
    const newThread = createThread();
    reloadThreads();
    setActiveThreadId(newThread.id);
  };

  const handleDeleteThread = (threadId: string) => {
    deleteThread(threadId);
    const remaining = reloadThreads();
    if (threadId === activeThreadId) {
      if (remaining.length > 0) {
        setActiveThreadId(remaining[0].id);
      } else {
        const fresh = createThread();
        setThreads([fresh]);
        setActiveThreadId(fresh.id);
      }
    }
  };

  if (!activeThreadId) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {showSettings ? (
        <SettingsScreen onClose={() => setShowSettings(false)} />
      ) : (
        <ChatScreen
          threadId={activeThreadId}
          onOpenSettings={() => setShowSettings(true)}
          onOpenThreads={() => {
            reloadThreads();
            setShowThreads(true);
          }}
          onNewThread={handleCreateThread}
          onMessagesChanged={reloadThreads}
        />
      )}

      <ThreadDrawerModal
        visible={showThreads}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => setActiveThreadId(id)}
        onCreateThread={handleCreateThread}
        onDeleteThread={handleDeleteThread}
        onClose={() => setShowThreads(false)}
      />
    </SafeAreaProvider>
  );
}
