import React, { useEffect, useRef, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Markdown, { MarkdownIt } from 'react-native-markdown-display';
import * as Clipboard from 'expo-clipboard';

interface MarkdownMessageProps {
  content: string;
}

const markdownItInstance = MarkdownIt({ typographer: true, linkify: true });

const CodeBlock = ({ code, language }: { code: string; language?: string }) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(code);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={styles.codeWrapper}>
      <View style={styles.codeHeader}>
        <Text style={styles.codeLang}>{language || 'code'}</Text>
        <TouchableOpacity onPress={handleCopy} style={styles.copyBtn} activeOpacity={0.7}>
          <Text style={styles.copyBtnText}>{copied ? 'Tersalin!' : 'Salin'}</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Text style={styles.codeContent} selectable>
          {code.replace(/\n$/, '')}
        </Text>
      </ScrollView>
    </View>
  );
};

export default function MarkdownMessage({ content }: MarkdownMessageProps) {
  const rules = {
    fence: (node: { key: string; content?: string; sourceInfo?: string }) => {
      const language = (node.sourceInfo || '').trim();
      return (
        <CodeBlock
          key={node.key}
          code={node.content || ''}
          language={language}
        />
      );
    },
  };

  return (
    <Markdown
      markdownit={markdownItInstance}
      style={markdownStyles}
      rules={rules}
    >
      {content}
    </Markdown>
  );
}

const styles = StyleSheet.create({
  codeWrapper: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    marginVertical: 8,
    overflow: 'hidden',
  },
  codeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  codeLang: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  copyBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: '#334155',
  },
  copyBtnText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '500',
  },
  codeContent: {
    color: '#F1F5F9',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    lineHeight: 19,
    padding: 12,
  },
});

const markdownStyles = StyleSheet.create({
  body: {
    color: '#1F2937',
    fontSize: 15,
    lineHeight: 22,
  },
  heading1: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 4,
    color: '#111827',
  },
  heading2: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 4,
    color: '#111827',
  },
  heading3: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 2,
    color: '#111827',
  },
  strong: { fontWeight: '700', color: '#111827' },
  em: { fontStyle: 'italic' },
  bullet_list: { marginVertical: 4 },
  ordered_list: { marginVertical: 4 },
  list_item: { marginVertical: 2 },
  code_inline: {
    backgroundColor: '#F3F4F6',
    color: '#DC2626',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  blockquote: {
    backgroundColor: '#F9FAFB',
    borderLeftWidth: 3,
    borderLeftColor: '#9CA3AF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginVertical: 6,
  },
  table: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 6,
    marginVertical: 8,
  },
  th: {
    backgroundColor: '#F3F4F6',
    padding: 6,
    fontWeight: '700',
  },
  td: {
    padding: 6,
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
  },
});
