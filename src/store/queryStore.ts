import { create } from 'zustand';

export const initialQuery = `for $s in elements("Student")
where $s.Course = 2
return {
    id: $s.Id,
    name: $s.Name
}`;

interface QueryState {
  query: string;
  setQuery: (query: string) => void;
}

export const useQueryStore = create<QueryState>((set) => ({
  query: initialQuery,
  setQuery: (query) => set({ query }),
}));
