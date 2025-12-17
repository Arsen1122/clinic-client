import '@testing-library/jest-dom';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      refresh: jest.fn(),
      back: jest.fn(),
      prefetch: jest.fn(),
    };
  },
  usePathname() {
    return '/';
  },
  useSearchParams() {
    return new URLSearchParams();
  },
}));

// Mock Apollo Client
jest.mock('@/lib/apollo-client', () => ({
  apolloClient: {
    query: jest.fn(),
    mutate: jest.fn(),
    subscribe: jest.fn(),
  },
  setAuthToken: jest.fn(),
}));


