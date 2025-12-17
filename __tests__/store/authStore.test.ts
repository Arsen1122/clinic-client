import { renderHook, act } from '@testing-library/react';
import { useAuthStore } from '@/store/authStore';

describe('AuthStore', () => {
  beforeEach(() => {
    const { result } = renderHook(() => useAuthStore());
    act(() => {
      result.current.clearAuth();
    });
  });

  it('initializes with null user and token', () => {
    const { result } = renderHook(() => useAuthStore());
    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('sets auth data correctly', () => {
    const { result } = renderHook(() => useAuthStore());
    const user = {
      id: '1',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'PATIENT' as const,
    };
    const token = 'test-token';

    act(() => {
      result.current.setAuth(user, token);
    });

    expect(result.current.user).toEqual(user);
    expect(result.current.token).toBe(token);
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('clears auth data correctly', () => {
    const { result } = renderHook(() => useAuthStore());
    const user = {
      id: '1',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'PATIENT' as const,
    };

    act(() => {
      result.current.setAuth(user, 'token');
      result.current.clearAuth();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.token).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('updates user data correctly', () => {
    const { result } = renderHook(() => useAuthStore());
    const user = {
      id: '1',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'PATIENT' as const,
    };

    act(() => {
      result.current.setAuth(user, 'token');
      result.current.updateUser({ firstName: 'Jane' });
    });

    expect(result.current.user?.firstName).toBe('Jane');
    expect(result.current.user?.lastName).toBe('Doe');
  });
});


