import * as SQLite from 'expo-sqlite';
import { Message, Thread } from '../types/chat';

export const DEFAULT_THREAD_TITLE = 'Percakapan Baru';

const db = SQLite.openDatabaseSync('ai_client.db');

export function initDatabase(): void {
  db.execSync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS threads (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      updatedAt INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY NOT NULL,
      threadId TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      model TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (threadId) REFERENCES threads(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_messages_thread_created
      ON messages (threadId, createdAt);
  `);
}

export function createThread(title: string = DEFAULT_THREAD_TITLE): Thread {
  const now = Date.now();
  const thread: Thread = {
    id: `thread_${now}_${Math.random().toString(36).slice(2, 7)}`,
    title,
    updatedAt: now,
  };
  db.runSync(
    'INSERT INTO threads (id, title, updatedAt) VALUES (?, ?, ?)',
    [thread.id, thread.title, thread.updatedAt]
  );
  return thread;
}

export function ensureThread(threadId: string, title: string = DEFAULT_THREAD_TITLE): void {
  const existing = db.getFirstSync<{ id: string }>(
    'SELECT id FROM threads WHERE id = ?',
    [threadId]
  );
  if (!existing) {
    db.runSync(
      'INSERT INTO threads (id, title, updatedAt) VALUES (?, ?, ?)',
      [threadId, title, Date.now()]
    );
  }
}

export function getThreads(): Thread[] {
  return db.getAllSync<Thread>(
    'SELECT id, title, updatedAt FROM threads ORDER BY updatedAt DESC'
  );
}

export function deleteThread(threadId: string): void {
  db.runSync('DELETE FROM threads WHERE id = ?', [threadId]);
}

export function saveMessage(msg: Message): void {
  ensureThread(msg.threadId);
  db.runSync(
    'INSERT INTO messages (id, threadId, role, content, model, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [msg.id, msg.threadId, msg.role, msg.content, msg.model, msg.createdAt]
  );

  // Auto-update thread title from first user message if still default
  if (msg.role === 'user') {
    const thread = db.getFirstSync<Thread>(
      'SELECT id, title, updatedAt FROM threads WHERE id = ?',
      [msg.threadId]
    );
    if (thread && thread.title === DEFAULT_THREAD_TITLE) {
      const compact = msg.content.replace(/\s+/g, ' ').trim();
      const autoTitle = compact.length > 42 ? `${compact.slice(0, 42)}...` : compact;
      db.runSync('UPDATE threads SET title = ?, updatedAt = ? WHERE id = ?', [
        autoTitle || DEFAULT_THREAD_TITLE,
        msg.createdAt,
        msg.threadId,
      ]);
      return;
    }
  }

  db.runSync('UPDATE threads SET updatedAt = ? WHERE id = ?', [msg.createdAt, msg.threadId]);
}

export function getMessagesByThread(threadId: string): Message[] {
  return db.getAllSync<Message>(
    'SELECT id, threadId, role, content, model, createdAt FROM messages WHERE threadId = ? ORDER BY createdAt ASC',
    [threadId]
  );
}
