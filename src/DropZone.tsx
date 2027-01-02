import { ImagePlus } from 'lucide-react';
import { useState } from 'react';

export default function DropZone({ label, files, multiple, onFiles }: { label: string; files: File[]; multiple?: boolean; onFiles: (f: File[]) => void }) {
  const [over, setOver] = useState(false);
  const add = (list: FileList | null) => {
    const next = Array.from(list ?? []).filter((f) => f.type.startsWith('image/'));
    if (next.length) onFiles(multiple ? [...files, ...next] : next.slice(0, 1));
  };
  return (
    <div>
      <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={`block cursor-pointer rounded-3xl border-2 border-dashed p-6 text-center focus-within:outline ${over ? 'border-blue-600 bg-blue-600/10' : 'border-zinc-400'}`}>
        <ImagePlus aria-hidden="true" className="mx-auto mb-1 h-8 w-8" />
        <span className="block font-semibold">{label}</span>
        <span className="text-sm">Drag photos here, or tap to choose</span>
        <input type="file" multiple={multiple} accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      </label>
      {files.length > 0 && <button type="button" className="mt-1 text-sm text-red-600" onClick={() => onFiles([])}>Remove {files.length} new photo(s)</button>}
    </div>
  );
}
