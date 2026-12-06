import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { platform } from '../../content';

const K = platform.code;
const COLORS: Record<string, string> = { c: '#9AA3B5', k: '#C4B5FD', s: '#FFD49A', p: '#8FD3FF', n: '#FF9E7A', t: '#E8EAF0' };

export function CodeCard({ reduced }: { reduced: boolean }) {
  const [copied, setCopied] = useState(false);
  const text = K.lines.map((l) => l.map(([, s]) => s).join('')).join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* буфер обмена недоступен — молча пропускаем */
    }
  };
  return (
    <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#151D30] p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#3A4458]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#3A4458]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#3A4458]" />
        <span className="ml-2 font-mono text-[12px] text-white/60">{K.file}</span>
        <button type="button" onClick={copy} aria-label="Скопировать код" className="ml-auto rounded-md p-1 text-white/70 hover:text-white">
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <pre className="overflow-x-auto font-mono text-[13px] leading-[1.7]">
        <code>
          {K.lines.map((line, i) => (
            <motion.span key={i} className="block min-h-[1.7em] whitespace-pre"
              initial={reduced ? false : { opacity: 0, x: -6 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              {line.map(([tok, s], j) => <span key={j} style={{ color: COLORS[tok] }}>{s}</span>)}
            </motion.span>
          ))}
        </code>
      </pre>
    </div>
  );
}
