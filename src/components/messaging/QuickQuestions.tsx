/** Optional quick-pick questions above a message box. Tapping adds the question; tapping again removes it. Buyers can ignore them and type freely. */
export const QUICK_QUESTIONS = [
  { label: 'Video walkthrough', text: 'Could you share a video walkthrough here on Vendibook?' },
  { label: 'Still available?', text: 'Is it still available?' },
  { label: 'Price flexible?', text: 'Is the price negotiable?' },
  { label: 'Delivery', text: 'Can it be delivered to my area?' },
  { label: 'Condition', text: 'Are there any known issues I should know about?' },
] as const;

export function toggleQuickQuestion(message: string, text: string): string {
  if (message.includes(text)) return message.replace(text, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+$/, '').replace(/^\s+/, '');
  const base = message.replace(/\s+$/, '');
  return base ? `${base} ${text}` : text;
}

export function QuickQuestions({ message, onChange, disabled }: { message: string; onChange: (next: string) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Quick questions (optional)">
      {QUICK_QUESTIONS.map((q) => {
        const on = message.includes(q.text);
        return (
          <button key={q.label} type="button" disabled={disabled} aria-pressed={on} onClick={() => onChange(toggleQuickQuestion(message, q.text))}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${on ? 'border-primary bg-primary/15 text-primary' : 'border-border bg-background text-muted-foreground hover:border-primary/60 hover:text-foreground'}`}>
            {on ? '✓ ' : '+ '}{q.label}
          </button>
        );
      })}
    </div>
  );
}
