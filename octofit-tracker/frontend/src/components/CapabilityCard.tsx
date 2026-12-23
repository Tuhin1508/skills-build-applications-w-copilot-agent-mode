import type { ReactNode } from 'react';
import type { ApiState } from '../api/client.js';

type Props<T> = {
  title: string;
  description: string;
  state: ApiState<T>;
  isEmpty: (data: T) => boolean;
  emptyText: string;
  children: (data: T) => ReactNode;
};

export function CapabilityCard<T>({ title, description, state, isEmpty, emptyText, children }: Props<T>) {
  let content: ReactNode;
  if (state.loading) {
    content = <p role="status">Loading {title.toLowerCase()}...</p>;
  } else if (state.error) {
    content = <p role="alert">Unable to load {title.toLowerCase()}: {state.error}</p>;
  } else if (!state.data || isEmpty(state.data)) {
    content = <p>{emptyText}</p>;
  } else {
    content = children(state.data);
  }

  return <section className="card h-100"><div className="card-body"><h2 className="h4">{title}</h2><p>{description}</p>{content}</div></section>;
}
