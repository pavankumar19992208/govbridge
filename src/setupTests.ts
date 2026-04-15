import { afterEach } from 'vitest';
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';

// Automatically cleanup DOM after each test to prevent memory leaks
afterEach(() => {
  cleanup();
});
