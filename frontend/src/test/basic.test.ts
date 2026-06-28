import { describe, it, expect } from 'vitest';

describe('Basic tests', () => {
  it('should pass a basic truthy test', () => {
    expect(true).toBe(true);
  });

  it('should verify simple math', () => {
    expect(2 + 2).toBe(4);
  });
});
