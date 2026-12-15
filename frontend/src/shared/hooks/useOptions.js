import useFetch from './useFetch';

// Dropdown options helper: useOptions('/admin/courses', (c) => c.name)
export default function useOptions(url, label = (r) => r.name, params) {
  const { data, loading } = useFetch(url, params);
  const raw = data || [];
  return { options: raw.map((r) => ({ value: r._id, label: label(r) })), raw, loading };
}
