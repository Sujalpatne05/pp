import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useStore } from '../store/useStore';

describe('State Management - useStore', () => {
  beforeEach(() => {
    // Reset store before each test
    const state = useStore.getState();
    useStore.setState({
      user: null,
      token: null,
      sidebar: true,
      darkMode: false,
      language: 'en',
    });
  });

  it('should have required state properties', () => {
    const state = useStore.getState();
    
    expect(state).toHaveProperty('user');
    expect(state).toHaveProperty('token');
    expect(state).toHaveProperty('sidebar');
    expect(state).toHaveProperty('darkMode');
    expect(state).toHaveProperty('language');
  });

  it('should initialize with default values', () => {
    const state = useStore.getState();
    
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(typeof state.sidebar).toBe('boolean');
    expect(typeof state.darkMode).toBe('boolean');
    expect(typeof state.language).toBe('string');
  });

  it('should update user state', () => {
    const testUser = { id: '1', name: 'Test User', email: 'test@example.com' };
    useStore.setState({ user: testUser });
    
    const state = useStore.getState();
    expect(state.user).toEqual(testUser);
  });

  it('should toggle sidebar state', () => {
    const initialState = useStore.getState().sidebar;
    useStore.setState({ sidebar: !initialState });
    
    const state = useStore.getState();
    expect(state.sidebar).toBe(!initialState);
  });

  it('should toggle dark mode', () => {
    useStore.setState({ darkMode: true });
    let state = useStore.getState();
    expect(state.darkMode).toBe(true);
    
    useStore.setState({ darkMode: false });
    state = useStore.getState();
    expect(state.darkMode).toBe(false);
  });

  it('should change language', () => {
    useStore.setState({ language: 'es' });
    let state = useStore.getState();
    expect(state.language).toBe('es');
    
    useStore.setState({ language: 'fr' });
    state = useStore.getState();
    expect(state.language).toBe('fr');
  });

  it('should set and clear token', () => {
    const testToken = 'test-jwt-token-xyz';
    useStore.setState({ token: testToken });
    let state = useStore.getState();
    expect(state.token).toBe(testToken);
    
    useStore.setState({ token: null });
    state = useStore.getState();
    expect(state.token).toBeNull();
  });

  it('should handle multiple state updates', () => {
    const testUser = { id: '1', name: 'Test User' };
    const testToken = 'token-123';
    
    useStore.setState({
      user: testUser,
      token: testToken,
      darkMode: true,
      language: 'es',
      sidebar: false,
    });
    
    const state = useStore.getState();
    expect(state.user).toEqual(testUser);
    expect(state.token).toBe(testToken);
    expect(state.darkMode).toBe(true);
    expect(state.language).toBe('es');
    expect(state.sidebar).toBe(false);
  });
});
