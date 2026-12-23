const replies = [
  'Thanks for reporting this. I am looking into it now.',
  'Could you share a screenshot and when this started?',
  'I have applied a fix. Please check and confirm.',
  'We are waiting on another team and will update you soon.',
];

export default function CannedReplies({ onPick }: { onPick: (text: string) => void }) {
  return (
    <select className="field mb-2" aria-label="Quick reply" value="" onChange={e => onPick(e.target.value)}>
      <option value="">Quick reply</option>
      {replies.map(r => <option key={r}>{r}</option>)}
    </select>
  );
}
