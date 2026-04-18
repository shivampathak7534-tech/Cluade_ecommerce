export const fmt = (n) => n != null ? '₹' + Math.round(n).toLocaleString('en-IN') : '—';

export const stars = (r) => {
  if (!r) return '';
  const full = Math.floor(r), half = r%1>=0.5;
  return '★'.repeat(full)+(half?'½':'')+'☆'.repeat(5-full-(half?1:0));
};

// Wishlist
const WL_KEY = 'dh_wishlist';
export const wishlist = {
  get:    () => JSON.parse(localStorage.getItem(WL_KEY)||'[]'),
  has:    (id) => wishlist.get().some(i=>i.id===id),
  toggle: (product) => {
    const list = wishlist.get();
    const idx  = list.findIndex(i=>i.id===product.id);
    const updated = idx>=0 ? list.filter((_,k)=>k!==idx) : [...list,product];
    localStorage.setItem(WL_KEY, JSON.stringify(updated));
    return idx<0;
  },
};

// Search history
const HIST_KEY = 'dh_history';
export const history = {
  get:   () => JSON.parse(localStorage.getItem(HIST_KEY)||'[]'),
  add:   (q) => { const h=[q,...history.get().filter(x=>x!==q)].slice(0,8); localStorage.setItem(HIST_KEY,JSON.stringify(h)); },
  clear: () => localStorage.removeItem(HIST_KEY),
};
