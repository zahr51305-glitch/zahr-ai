'use client';

import { useState } from 'react';
import { Send, Plus } from 'lucide-react';

type ChatRow = {
  id: string;
  title: string;
  updated_at: string;
};

type Msg = {
  role: 'user' | 'assistant';
  content: string;
};

export function Chat({ initialChats }: { initialChats: ChatRow[] }) {
  const [chatId, setChatId] = useState<string | null>(null);
  const [chats, setChats] = useState(initialChats);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [model, setModel] = useState('zahr-mini');
  const [busy, setBusy] = useState(false);

  async function loadChat(id: string) {
    try {
      const response = await fetch(`/api/chats/${id}`);
      if (!response.ok) throw new Error('Gagal memuat percakapan');

      const data = await response.json();
      setChatId(id);
      setMessages(data.messages || []);
    } catch (error) {
      console.error('[LOAD_CHAT]', error);
    }
  }

  async function send() {
    const prompt = text.trim();
    if (!prompt || busy) return;

    const selectedModel = model;
    const currentChatId = chatId;

    setText('');
    setBusy(true);

    const next: Msg[] = [
      ...messages,
      { role: 'user', content: prompt },
    ];

    setMessages([
      ...next,
      { role: 'assistant', content: '' },
    ]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: currentChatId,
          message: prompt,
          model: selectedModel,
        }),
      });

      if (!response.ok) {
        const raw = await response.text();
        let data: any = {};

        try {
          data = JSON.parse(raw);
        } catch {
          data = { error: raw };
        }

        throw new Error(
          [
            data.error || 'Request gagal',
            data.detail
              ? `HTTP ${data.provider_status || response.status}: ${data.detail}`
              : '',
          ].filter(Boolean).join(' — ')
        );
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Stream tidak tersedia');

      const decoder = new TextDecoder('utf-8');
      let pending = '';
      let answer = '';
      let activeChatId = currentChatId;

      function processLine(line: string) {
        line = line.trim();

        if (!line.startsWith('data:')) return;

        const raw = line.slice(5).trim();
        if (!raw || raw === '[DONE]') return;

        let data: any;

        try {
          data = JSON.parse(raw);
        } catch {
          throw new Error(
            'Format streaming JSON tidak valid: ' + raw.slice(0, 180)
          );
        }

        if (data.error) {
          const message =
            typeof data.error === 'string'
              ? data.error
              : data.error.message || JSON.stringify(data.error);

          throw new Error(message);
        }

        if (data.chat_id) {
          activeChatId = data.chat_id;
          setChatId(data.chat_id);
        }

        const delta = data.choices?.[0]?.delta?.content;

        if (typeof delta === 'string' && delta.length > 0) {
          answer += delta;

          setMessages([
            ...next,
            { role: 'assistant', content: answer },
          ]);
        }
      }

      while (true) {
        const { done, value } = await reader.read();

        pending += decoder.decode(value, { stream: !done });

        const lines = pending.split(/\r?\n/);
        pending = lines.pop() || '';

        for (const line of lines) {
          processLine(line);
        }

        if (done) break;
      }

      if (pending.trim()) {
        processLine(pending);
      }

      if (!answer) {
        throw new Error('Provider tidak mengirim jawaban.');
      }

      const list = await fetch('/api/chats');

      if (list.ok) {
        const data = await list.json();
        setChats(data.chats || []);
      }

      if (activeChatId) setChatId(activeChatId);

    } catch (error) {
      setMessages([
        ...next,
        {
          role: 'assistant',
          content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="chatbox">
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 10,
        flexWrap: 'wrap'
      }}>
        <div>
          <h1 className="title">
            {chatId ? 'Percakapan' : 'Apa yang ingin kamu lakukan?'}
          </h1>
          <p className="muted" style={{ fontSize: 13 }}>
            Zahr AI siap membantu.
          </p>
        </div>

        <div className="row">
          <select
            className="field"
            style={{ width: 155 }}
            value={model}
            disabled={busy}
            onChange={e => setModel(e.target.value)}
          >
            {[
              'zahr-mini',
              'zahr-extra',
              'zahr-pro',
              'zahr-water',
              'zahr-helium',
              'zahr-luminar',
              'zahr-pentagon'
            ].map(x => (
              <option key={x} value={x}>
                {x.replace('zahr-', 'Zahr ')}
              </option>
            ))}
          </select>

          <button
            className="btn"
            disabled={busy}
            onClick={() => {
              setChatId(null);
              setMessages([]);
            }}
          >
            <Plus size={15} />
            Chat baru
          </button>
        </div>
      </div>

      <div className="messages">
        {messages.length === 0 ? (
          <div
            className="muted"
            style={{ textAlign: 'center', padding: '70px 10px' }}
          >
            Mulai percakapan baru atau pilih riwayat di bawah.
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={`bubble ${
                message.role === 'user'
                  ? 'userbubble'
                  : 'assistantbubble'
              }`}
            >
              {message.content || (busy ? 'Mengetik…' : '')}
            </div>
          ))
        )}
      </div>

      <div className="composer">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          placeholder="Kirim pesan ke Zahr AI…"
          disabled={busy}
        />

        <button
          className="btn primary"
          onClick={() => void send()}
          disabled={busy || !text.trim()}
        >
          <Send size={16} />
        </button>
      </div>

      <div style={{ paddingTop: 14 }}>
        <div className="navlabel">Recents</div>

        {chats.slice(0, 8).map(chat => (
          <button
            key={chat.id}
            className="navbutton"
            disabled={busy}
            onClick={() => void loadChat(chat.id)}
          >
            {chat.title || 'New chat'}
          </button>
        ))}
      </div>
    </div>
  );
}
