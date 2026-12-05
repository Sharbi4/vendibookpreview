import { describe, it, expect } from 'vitest';
import { toggleQuickQuestion } from '../QuickQuestions';
const q = 'Is it still available?';
describe('toggleQuickQuestion', () => {
  it('adds a question after the greeting', () => expect(toggleQuickQuestion('Hi!', q)).toBe('Hi! Is it still available?'));
  it('removes it when tapped again', () => expect(toggleQuickQuestion('Hi! Is it still available?', q)).toBe('Hi!'));
  it('fills an empty box', () => expect(toggleQuickQuestion('', q)).toBe(q));
});
