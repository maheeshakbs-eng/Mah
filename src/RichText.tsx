import { useRef, useState } from 'react';
import { richClass, toHtml } from './rich';

const colors = ['#e11d48', '#ea580c', '#16a34a', '#2563eb', '#9333ea', '#6b7280'];
const tools = [['bold', 'B'], ['italic', 'I'], ['underline', 'U'], ['insertUnorderedList', '• List']] as const;
const sizes = [['2', 'Small'], ['3', 'Normal'], ['5', 'Large'], ['6', 'Huge']] as const;
const key = 'rounded-xl bg-white px-3 py-2 text-sm font-semibold dark:bg-black';

export default function RichText({ name, initial = '' }: { name: string; initial?: string }) {
  const [start] = useState(() => toHtml(initial));
  const [html, setHtml] = useState(start);
  const box = useRef<HTMLDivElement>(null);
  const run = (cmd: string, value?: string) => {
    box.current?.focus();
    document.execCommand(cmd, false, value);
    setHtml(box.current?.innerHTML ?? '');
  };
  // Keeps the text selection while a toolbar button is pressed.
  const keep = (e: { preventDefault: () => void }) => e.preventDefault();

  return (
    <div className="mt-1 space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {tools.map(([c, label]) => <button type="button" key={c} className={key} onMouseDown={keep} onClick={() => run(c)}>{label}</button>)}
        {sizes.map(([v, label]) => <button type="button" key={v} className={key} onMouseDown={keep} onClick={() => run('fontSize', v)}>{label}</button>)}
        {colors.map((c) => <button type="button" key={c} aria-label={`Text colour ${c}`} className="h-9 w-9 rounded-full" style={{ background: c }} onMouseDown={keep} onClick={() => run('foreColor', c)} />)}
        <button type="button" className={key} onMouseDown={keep} onClick={() => run('removeFormat')}>Clear</button>
      </div>
      <div ref={box} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Story"
        className={`min-h-[220px] rounded-2xl border border-zinc-300 bg-white p-3 font-normal dark:border-zinc-700 dark:bg-black ${richClass}`}
        dangerouslySetInnerHTML={{ __html: start }}
        onInput={(e) => setHtml(e.currentTarget.innerHTML)}
        onPaste={(e) => { e.preventDefault(); run('insertText', e.clipboardData.getData('text/plain')); }} />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
