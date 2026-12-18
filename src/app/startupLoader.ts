import { useLayoutEffect } from 'react';

export function StartupReady() {
  useLayoutEffect(() => {
    if (document.getElementById('vyro-startup-loader')) {
      document.dispatchEvent(new Event('vyro:startup-ready'));
    }
  }, []);

  return null;
}
