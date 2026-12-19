/** Short statements, numbered. */
export function Beliefs({ items }: { items: string[] }) {
  return (
    <ol className="beliefs">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ol>
  );
}

type Note = { topic: string; research: string; view: string; change: string };

/** A topic from my research notes: what the research says, what I think, what I changed. */
export function ResearchNotes({ notes }: { notes: Note[] }) {
  return (
    <ul className="notes">
      {notes.map(({ topic, research, view, change }) => (
        <li key={topic}>
          <h4>{topic}</h4>
          <dl>
            <dt className="label">What the research says</dt>
            <dd>{research}</dd>
            <dt className="label">My view</dt>
            <dd>{view}</dd>
            <dt className="label">What I changed</dt>
            <dd>{change}</dd>
          </dl>
        </li>
      ))}
    </ul>
  );
}
