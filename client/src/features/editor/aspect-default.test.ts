import { expect, test } from 'vite-plus/test';
import { emptyDeck } from './store';

test('CLI-TC105: a new note starts as a 16:9 deck', () => {
  expect(emptyDeck().aspect).toBe('16:9');
});
