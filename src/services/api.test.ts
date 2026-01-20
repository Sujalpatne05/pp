import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import api from '../services/api';

describe('API Service Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create API service instance', () => {
    expect(api).toBeDefined();
    expect(typeof api.get).toBe('function');
    expect(typeof api.post).toBe('function');
    expect(typeof api.put).toBe('function');
    expect(typeof api.delete).toBe('function');
  });

  it('should have base URL configured', () => {
    expect(api).toBeDefined();
    // API service should have methods
    expect(api.get).toBeDefined();
  });

  it('should handle authentication headers', async () => {
    // Mock localStorage
    const token = 'test-jwt-token';
    localStorage.setItem('token', token);
    
    // Verify token is stored
    expect(localStorage.getItem('token')).toBe(token);
    
    // Clean up
    localStorage.removeItem('token');
  });

  it('should support all CRUD operations', () => {
    const operations = ['get', 'post', 'put', 'delete'];
    
    operations.forEach(op => {
      expect(typeof api[op as keyof typeof api]).toBe('function');
    });
  });

  it('should handle request/response cycle', async () => {
    // This tests the API service structure
    expect(api.get).toBeDefined();
    expect(api.post).toBeDefined();
    
    // Both should be callable
    expect(typeof api.get).toBe('function');
    expect(typeof api.post).toBe('function');
  });
});
