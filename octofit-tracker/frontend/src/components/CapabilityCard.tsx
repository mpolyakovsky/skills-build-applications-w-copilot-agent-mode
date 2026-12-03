import { useEffect, useState, type ReactNode } from 'react';

type Props<T> = {
  title: string;
  description: string;
  load: () => Promise<T[]>;
  emptyText: string;
  renderItem: (item: T) => ReactNode;
};

// `load` must be a stable reference (define it at module level).
export function CapabilityCard<T>({ title, description, load, emptyText, renderItem }: Props<T>) {
  const [items, setItems] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    load()
      .then((result) => {
        if (!Array.isArray(result)) throw new Error('Unexpected API response');
        if (active) setItems(result);
      })
      .catch((requestError: unknown) => {
        if (active) {
          const message = requestError instanceof Error ? requestError.message : 'Unknown error';
          setError(`Unable to load ${title.toLowerCase()}: ${message}`);
        }
      });

    return () => {
      active = false;
    };
  }, [load, title]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {error ? (
          <p role="alert">{error}</p>
        ) : items === null ? (
          <p role="status">Loading {title.toLowerCase()}...</p>
        ) : items.length === 0 ? (
          <p>{emptyText}</p>
        ) : (
          <ul>
            {items.map((item, index) => <li key={index}>{renderItem(item)}</li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
