import { useEffect, useMemo, useRef } from 'react';
import { createIsland } from './index.js';

export function useIsland(options) {
  const islandRef = useRef(null);

  useEffect(() => {
    islandRef.current = createIsland(options);
    return () => {
      islandRef.current?.destroy();
      islandRef.current = null;
    };
  }, []);

  // one stable object, so it never changes between renders
  return useMemo(() => ({
    loading: (m) => islandRef.current?.loading(m),
    success: (m) => islandRef.current?.success(m),
    error: (m) => islandRef.current?.error(m),
    hide: () => islandRef.current?.hide(),
    destroy: () => islandRef.current?.destroy(),
    promise: (task, msgs) =>
      islandRef.current ? islandRef.current.promise(task, msgs) : Promise.resolve(task),
  }), []);
}