import type { ReactNode } from 'react';

type Props = {
  loading: boolean;
  error: string | null;
  empty: boolean;
  emptyMessage: string;
  children: ReactNode;
};

export function ApiResource({ loading, error, empty, emptyMessage, children }: Props) {
  if (loading) return <p role="status">Loading...</p>;
  if (error) return <p role="alert">Unable to load data: {error}</p>;
  if (empty) return <p>{emptyMessage}</p>;
  return <>{children}</>;
}
