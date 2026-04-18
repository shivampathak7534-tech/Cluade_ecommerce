const BASE = import.meta.env.VITE_API_URL || '';

async function request(path) {
  const res = await fetch(`${BASE}${path}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  search:  (q, sort='') => request(`/api/search?q=${encodeURIComponent(q)}${sort?`&sort=${sort}`:''}`),
  similar: (title, exclude='') => request(`/api/search/similar?title=${encodeURIComponent(title)}&exclude=${exclude}`),
  trending: () => request('/api/deals/trending'),
  category: (cat, sort='') => request(`/api/deals/category/${cat}${sort?`?sort=${sort}`:''}`),
  health:  () => request('/api/health'),
};
