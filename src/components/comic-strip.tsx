import { type StripName, strips } from '@/stories/strips';
import { PlayOnce } from './play-once';

export function ComicStrip({ strip }: { strip: StripName }) {
  const panels = strips[strip];
  return (
    <PlayOnce stepCount={panels.length} stepMs={1100} className="comic-strip">
      <ol>
        {panels.map(({ caption, drawing }) => (
          <li key={caption}>
            {drawing}
            <p>{caption}</p>
          </li>
        ))}
      </ol>
    </PlayOnce>
  );
}
