type Decision = { choice: string; insteadOf: string; why: string; price: string };

/** Why this and not something else, and what it costs. */
export function Decisions({ items }: { items: Decision[] }) {
  return (
    <section aria-labelledby="decisions" className="decisions">
      <h2 id="decisions" className="mb-2 font-serif text-3xl text-navy">
        Decisions
      </h2>
      <ul>
        {items.map(({ choice, insteadOf, why, price }) => (
          <li key={choice}>
            <h3>{choice}</h3>
            <p className="text-base text-muted">instead of {insteadOf}</p>
            <p>{why}</p>
            <p className="text-base">
              <span className="label">The price</span> {price}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
