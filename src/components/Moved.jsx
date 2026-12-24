import { useEffect } from "react";

/**
 * Leaves the React app for the redesigned home page, which is a separate
 * static page (see redesignHome in vite.config.js). `to` is a section there,
 * such as "about". The dev server has no redesigned home page, so there it
 * shows the old page passed as children.
 */
function Moved({ to, children }) {
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    if (to) window.location.replace(`/#${to}`);
    else window.location.reload(); // already at "/", so load the real one
  }, [to]);

  return import.meta.env.PROD ? null : children;
}

export default Moved;
