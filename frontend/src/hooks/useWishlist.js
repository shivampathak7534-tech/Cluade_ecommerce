import { useState, useCallback } from 'react';
import { wishlist as wl } from '../utils/helpers';

export function useWishlist() {
  const [items, setItems] = useState(() => wl.get());

  const toggle = useCallback((product) => {
    const added = wl.toggle(product);
    setItems(wl.get());
    return added;
  }, []);

  const has = useCallback((id) => items.some(i => i.id === id), [items]);

  return { items, toggle, has, count: items.length };
}
