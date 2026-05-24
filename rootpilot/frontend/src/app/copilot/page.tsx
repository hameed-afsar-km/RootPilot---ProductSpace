'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  MessageSquare, Send, Loader2, BrainCircuit, Sparkles, User, Check, Copy,
  Activity, GitBranch, Clock, Lightbulb, FileText
} from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useSendCopilot } from '@/lib/hooks';

interface Message { role: 'user' | 'ai'; content: string; }

const SUGGESTIONS = [
  { text: "Why did the checkout service fail?", icon: Activity },
  { text: "What changed before the incident?", icon: GitBranch },
  { text: "Which services are affected?", icon: Clock },
  { text: "How do I fix this?", icon: Lightbulb },
  { text: "Generate a postmortem summary", icon: FileText },
];

function CodeBlock({ language, value }: { language: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-white/[0.06] bg-[#040914] shadow-md">
      <div className="flex items-center justify-between px-4 py-2 bg-black/40 text-[10px] text-zinc-500 font-mono select-none border-b border-white/[0.04]">
        <span className="uppercase text-[9px] tracking-wider font-semibold text-zinc-400">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-zinc-300 transition-colors cursor-pointer px-2 py-0.5 rounded hover:bg-white/[0.04]"
        >
          {copied ? (
            <>
              <Check size={11} className="text-green-400" />
              <span className="text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={11} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="p-3.5 overflow-x-auto">
        <pre className="m-0 p-0 bg-transparent border-0 rounded-none">
          <code className="text-xs text-zinc-300 leading-relaxed font-mono">
            {value}
          </code>
        </pre>
      </div>
    </div>
  );
}

export default function CopilotPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: "Hello! I'm RootPilot AI Copilot — your intelligent SRE assistant.\n\nI have full context of your infrastructure and any active incidents. Ask me anything about system health, root causes, or remediation steps." },
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sendMsg = useSendCopilot();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea height as user types
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  }, [input]);

  const handleSend = async (text?: string) => {
    const msg = text ?? input.trim();
    if (!msg) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    try {
      const res = await sendMsg.mutateAsync(msg);
      setMessages(prev => [...prev, { role: 'ai', content: res.response }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: '⚠️ Unable to reach RootPilot AI. Please check the backend connection.' }]);
    }
  };

  const isLoading = sendMsg.isPending;

  return (
    <AppShell title="AI Copilot" subtitle="Contextual SRE intelligence powered by Gemini AI">
      <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)]">
        {/* Chat area */}
        <div className="rounded-2xl overflow-hidden mb-4 flex-1 flex flex-col shadow-glow-indigo"
          style={{
            background: 'rgba(255,255,255,0.02)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderRadius: '14px',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
          {/* Header */}
          <div className="flex items-center gap-3 px-5 py-3.5 shrink-0"
            style={{ background: 'rgba(0,0,0,0.25)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,#6366f1,#a78bfa)', boxShadow: '0 0 16px rgba(139,92,246,0.35)' }}>
              <BrainCircuit size={15} className="text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">RootPilot AI Copilot</p>
              <p className="text-[10px] text-green-400 flex items-center gap-1 mt-0.5">
                <span className="status-dot healthy" style={{ width: '6px', height: '6px' }} /> Agent Active
              </p>
            </div>
            <div className="ml-auto text-[10px] text-zinc-500 flex items-center gap-1">
              <Sparkles size={10} className="text-purple-400" /> Powered by Gemini AI
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className={`flex gap-3 items-start ${msg.role === 'user' ? 'flex-row-reverse justify-start' : 'justify-start'}`}>
                  
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm border ${
                    msg.role === 'user'
                      ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                      : 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                  }`}>
                    {msg.role === 'user' ? <User size={13} /> : <BrainCircuit size={13} className="animate-pulse" />}
                  </div>

                  {/* Bubble */}
                  <div className={`max-w-[85%] px-4 py-3 rounded-xl text-sm ${msg.role === 'user' ? 'chat-user' : 'chat-ai'}`}
                    style={{
                      borderRadius: msg.role === 'user' ? '12px 0px 12px 12px' : '0px 12px 12px 12px',
                      background: msg.role === 'user' ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)',
                      backdropFilter: 'blur(8px)',
                      WebkitBackdropFilter: 'blur(8px)',
                    }}>
                    {msg.role === 'ai' ? (
                      <div className="prose-markdown text-zinc-300 text-xs">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            code: ({ node, className, children, ...props }: any) => {
                              const match = /language-(\w+)/.exec(className || '');
                              const hasNewline = String(children).includes('\n');
                              if (match || hasNewline) {
                                return (
                                  <CodeBlock
                                    language={match ? match[1] : 'code'}
                                    value={String(children).replace(/\n$/, '')}
                                  />
                                );
                              }
                              return (
                                <code className="text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/15 font-mono text-[11px]" {...props}>
                                  {children}
                                </code>
                              );
                            }
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="text-zinc-100 text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex gap-3 items-start justify-start">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border bg-purple-500/10 border-purple-500/30 text-purple-400">
                  <BrainCircuit size={13} className="animate-spin" />
                </div>
                <div className="chat-ai px-4 py-3 rounded-xl flex items-center gap-2.5"
                  style={{
                    borderRadius: '0px 12px 12px 12px',
                    background: 'rgba(255,255,255,0.02)',
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)',
                  }}>
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-purple-400"
                        animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} />
                    ))}
                  </div>
                  <span className="text-[11px] text-zinc-500 font-medium">Analyzing signals…</span>
                </div>
              </motion.div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Suggestions */}
        <div className="flex flex-wrap gap-2.5 mb-5 justify-center">
          {SUGGESTIONS.map((s, i) => {
            const SuggestionIcon = s.icon;
            return (
              <motion.button
                key={s.text}
                onClick={() => handleSend(s.text)}
                disabled={isLoading}
                whileHover={{ scale: 1.02, translateY: -1 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.2 }}
                className="text-[11px] px-4 py-2 rounded-full text-zinc-400 hover:text-zinc-200 transition-all flex items-center gap-1.5 cursor-pointer hover:border-white/[0.12] hover:shadow-[0_12px_48px_rgba(0,0,0,0.4)] hover:-translate-y-0.5"
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  borderRadius: '14px',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <SuggestionIcon size={12} className="text-indigo-400" />
                <span>{s.text}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Input */}
        <div className="relative shrink-0">
          <div className="flex gap-3 items-end p-2.5 rounded-2xl border bg-[#050b16]/85 backdrop-blur-md transition-all shadow-lg"
            style={{
              borderColor: input.trim() ? 'rgba(99,102,241,0.35)' : 'rgba(99,102,241,0.12)',
              boxShadow: input.trim() ? '0 0 20px rgba(99,102,241,0.1)' : 'inset 0 0 10px rgba(0,0,0,0.2)',
            }}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask about incidents, root causes, or remediation steps…"
              disabled={isLoading}
              rows={1}
              className="flex-1 max-h-32 min-h-[38px] py-2.5 px-4 text-xs rounded-xl text-zinc-200 placeholder-zinc-600 focus:outline-none transition-all resize-none bg-transparent"
              style={{
                lineHeight: '1.5',
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              className="p-3 rounded-xl font-semibold flex items-center justify-center transition-all disabled:opacity-30 text-white shrink-0 cursor-pointer shadow-md"
              style={{
                background: 'linear-gradient(135deg,#6366f1,#a78bfa)',
                boxShadow: input.trim() ? '0 0 16px rgba(99,102,241,0.35)' : 'none',
              }}
            >
              {isLoading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            </button>
          </div>
          <div className="flex justify-between px-3 mt-1.5 select-none">
            <span className="text-[10px] text-zinc-600">Tip: Press Enter to send, Shift + Enter for new line</span>
            <span className="text-[10px] text-zinc-600">RootPilot Copilot v1.0</span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
