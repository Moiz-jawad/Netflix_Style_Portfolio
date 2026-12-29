import { useEffect, useState } from 'react';

/** Phone menu state. The menu closes itself when the layout becomes wide. */
export function useNavbarViewModel() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const closeOnWide = () => {
      if (media.matches) setMenuOpen(false);
    };
    media.addEventListener('change', closeOnWide);
    return () => media.removeEventListener('change', closeOnWide);
  }, []);

  return {
    menuOpen,
    toggleMenu: () => setMenuOpen((open) => !open),
    closeMenu: () => setMenuOpen(false),
  };
}
