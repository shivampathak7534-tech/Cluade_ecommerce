import { useState, useCallback, useRef } from 'react';

export function useToast() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [icon, setIcon]       = useState('✅');
  const timer = useRef(null);

  const toast = useCallback((msg, ic='✅') => {
    setMessage(msg); setIcon(ic); setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(()=>setVisible(false), 2800);
  }, []);

  const Toast = () => (
    <div className={`toast${visible?' show':''}`}>
      <span>{icon}</span><span>{message}</span>
    </div>
  );

  return { toast, Toast };
}
