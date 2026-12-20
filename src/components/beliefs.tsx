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

type Note = { topic: string; excerpt: string };

/**
 * A topic from my research notes, with one short paragraph: what the research says,
 * what I think, what I changed.
 */
export function ResearchNotes({ notes }: { notes: Note[] }) {
  return (
    <ul className="notes">
      {notes.map(({ topic, excerpt }) => (
        <li key={topic}>
          <h4>{topic}</h4>
          <p>{excerpt}</p>
        </li>
      ))}
    </ul>
  );
}
