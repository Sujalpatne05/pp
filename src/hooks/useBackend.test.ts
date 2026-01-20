import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useBackendResource } from '../hooks/useBackend';
import { renderHook, waitFor } from '@testing-library/react';

describe('useBackendResource Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with loading state and empty data array', () => {
    const { result } = renderHook(() => useBackendResource('sales'));
    
    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBe(null);
    expect(Array.isArray(result.current.data)).toBe(true);
    expect(result.current.data.length).toBe(0);
  });

  it('returns function to refetch data', () => {
    const { result } = renderHook(() => useBackendResource('sales'));
    
    expect(typeof result.current.refetch).toBe('function');
  });

  it('provides create method for new items', () => {
    const { result } = renderHook(() => useBackendResource('sales'));
    
    expect(typeof result.current.create).toBe('function');
  });

  it('provides update method for existing items', () => {
    const { result } = renderHook(() => useBackendResource('sales'));
    
    expect(typeof result.current.update).toBe('function');
  });

  it('provides remove method for deleting items', () => {
    const { result } = renderHook(() => useBackendResource('sales'));
    
    expect(typeof result.current.remove).toBe('function');
  });

  it('provides refetch method to reload data', () => {
    const { result } = renderHook(() => useBackendResource('sales'));
    
    expect(typeof result.current.refetch).toBe('function');
  });

  it('handles multiple resource types', () => {
    const resources = ['sales', 'inventory', 'production', 'orders', 'payments'];
    
    resources.forEach(resource => {
      const { result } = renderHook(() => useBackendResource(resource));
      expect(result.current.loading).toBe(true);
      expect(Array.isArray(result.current.data)).toBe(true);
    });
  });
});
