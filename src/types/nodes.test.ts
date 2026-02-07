import { describe, it, expect } from 'vitest';
import { areTypesCompatible } from './nodes';

describe('areTypesCompatible', () => {
  it('allows number to number', () => {
    expect(areTypesCompatible('number', 'number')).toBe(true);
  });

  it('allows number to any', () => {
    expect(areTypesCompatible('number', 'any')).toBe(true);
  });

  it('allows any to number', () => {
    expect(areTypesCompatible('any', 'number')).toBe(true);
  });

  it('allows text to text', () => {
    expect(areTypesCompatible('text', 'text')).toBe(true);
  });

  it('allows html to text', () => {
    expect(areTypesCompatible('html', 'text')).toBe(true);
  });

  it('rejects text to number', () => {
    expect(areTypesCompatible('text', 'number')).toBe(false);
  });

  it('rejects number to text', () => {
    expect(areTypesCompatible('number', 'text')).toBe(false);
  });

  it('allows json to json', () => {
    expect(areTypesCompatible('json', 'json')).toBe(true);
  });

  it('allows number to signal', () => {
    expect(areTypesCompatible('number', 'signal')).toBe(true);
  });

  it('allows vec2 to signal', () => {
    expect(areTypesCompatible('vec2', 'signal')).toBe(true);
  });

  it('allows vec3 to signal', () => {
    expect(areTypesCompatible('vec3', 'signal')).toBe(true);
  });

  it('allows vec4 to signal', () => {
    expect(areTypesCompatible('vec4', 'signal')).toBe(true);
  });
});
