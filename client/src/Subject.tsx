import { useEffect, useState } from 'react';
import { api } from './api';

export default function Subject() {
  const [text, setText] = useState('');
  const [articles, setArticles] = useState<any[]>([]);
  useEffect(() => { api('/articles').then(setArticles).catch(() => {}); }, []);
  const words = text.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  const matches = articles.filter(a => words.some(w => a.title.toLowerCase().includes(w))).slice(0, 3);
  return (
    <div className="sm:col-span-2">
      <input className="field" name="subject" placeholder="Subject" value={text} onChange={e => setText(e.target.value)} required />
      {matches.length > 0 && (
        <div className="fade mt-2 rounded-md border border-teal-200 bg-teal-50 p-3">
          <p className="mb-1 font-medium">These might solve it right away</p>
          {matches.map(a => <details key={a.id}><summary className="cursor-pointer py-1 text-brand">{a.title}</summary><p className="whitespace-pre-wrap pb-2">{a.body}</p></details>)}
        </div>
      )}
    </div>
  );
}
