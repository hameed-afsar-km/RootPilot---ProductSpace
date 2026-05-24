'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FileText, Loader2, Download, Sparkles, AlertTriangle, Check, Copy } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useActiveIncident } from '@/lib/hooks';
import { useGeneratePostmortem } from '@/lib/hooks';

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
      <div className="flex items-center justify-between px-4 py-2 bg-black/30 text-[10px] text-zinc-500 font-mono select-none border-b border-white/[0.04]">
        <span className="uppercase text-[9px] tracking-wider font-semibold text-zinc-400">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-zinc-300 transition-colors cursor-pointer px-2 py-0.5 rounded hover:bg-white/5"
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

export default function PostmortemPage() {
  const [report, setReport]   = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { data: activeData }  = useActiveIncident();
  const genPostmortem = useGeneratePostmortem();
  const incident = activeData?.incident;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await genPostmortem.mutateAsync();
      setReport(res.report);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!report) return;
    const blob = new Blob([report], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `postmortem-${Date.now()}.md`;
    a.click();
  };

  return (
    <AppShell title="Postmortem Generator" subtitle="AI-generated incident reports for blameless retrospectives">
      <div className="max-w-4xl mx-auto font-sans">
        {!incident && (
          <div className="mb-5 rounded-xl px-5 py-4 flex items-center gap-3 animate-pulse"
            style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <AlertTriangle size={14} className="text-zinc-500" />
            <p className="text-sm text-zinc-400">No active incident — trigger a simulation first for a rich postmortem</p>
            <a href="/simulation" className="ml-auto text-xs text-indigo-400 border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 rounded-lg hover:bg-indigo-500/20 transition-all font-medium">
              Simulator →
            </a>
          </div>
        )}

        {/* Generate button */}
        <div className="flex items-center gap-4 mb-6">
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={handleGenerate} disabled={loading}
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white transition-all disabled:opacity-50 cursor-pointer"
            style={{ background: 'linear-gradient(135deg,#6366f1,#a78bfa)', boxShadow: '0 0 25px rgba(99,102,241,0.25)' }}>
            {loading
              ? <><Loader2 size={16} className="animate-spin" /> Generating…</>
              : <><Sparkles size={16} /> Generate AI Postmortem</>}
          </motion.button>
          {report && (
            <button onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-3.5 rounded-xl font-medium text-zinc-300 bg-white/5 border border-white/[0.06] hover:bg-white/10 transition-all text-sm cursor-pointer">
              <Download size={15} /> Download .md
            </button>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="rounded-xl p-8 mb-5 text-center"
            style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 0 25px rgba(99,102,241,0.25)' }}>
            <div className="ai-thinking h-1 rounded-full mb-6 max-w-xs mx-auto" />
            <Loader2 size={32} className="text-indigo-400 animate-spin mx-auto mb-4" />
            <p className="text-zinc-400 text-sm font-semibold">RootPilot AI is analyzing the incident and generating a comprehensive postmortem…</p>
            <div className="mt-4 text-xs text-zinc-500 space-y-1">
              <p>• Correlating incident timeline</p>
              <p>• Synthesizing root cause analysis</p>
              <p>• Generating recommendations</p>
            </div>
          </motion.div>
        )}

        {/* Report */}
        <AnimatePresence>
          {report && !loading && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-xl overflow-hidden"
              style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 0 30px rgba(167,139,250,0.2)' }}>
              <div className="flex items-center gap-3 px-5 py-3.5"
                style={{ background: 'rgba(0,0,0,0.25)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <FileText size={14} className="text-indigo-400" />
                <span className="text-xs font-semibold text-zinc-200">Postmortem Report</span>
                <span className="ml-auto text-[10px] text-zinc-500">AI-generated • {new Date().toLocaleString()}</span>
              </div>
              <div className="p-6 prose-markdown text-zinc-300 max-w-none overflow-y-auto"
                style={{ maxHeight: '600px' }}>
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
                  {report}
                </ReactMarkdown>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!report && !loading && (
          <div className="rounded-xl p-16 flex flex-col items-center justify-center text-center"
            style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <FileText size={48} className="text-zinc-700 mb-4" />
            <p className="text-zinc-400 font-semibold mb-1">No Report Generated Yet</p>
            <p className="text-zinc-600 text-sm">Click the button above to generate an AI-powered postmortem</p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
