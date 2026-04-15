import { useEffect, useRef } from 'react';

export function useDebounce(value: unknown, delay: number, callback: () => void): void {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    timer.current = setTimeout(() => {
      callback();
    }, delay);
    return () => clearTimeout(timer.current);
  });
}
