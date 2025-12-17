import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from '@/components/auth/LoginForm';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';


jest.mock('@/store/authStore');
jest.mock('@/store/uiStore');
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [
    jest.fn(),
    { loading: false },
  ],
}));

describe('LoginForm', () => {
  beforeEach(() => {
    (useAuthStore as jest.Mock).mockReturnValue({
      setAuth: jest.fn(),
    });
    (useUIStore as jest.Mock).mockReturnValue({
      error: null,
      setError: jest.fn(),
    });
  });

  it('renders login form', () => {
    render(<LoginForm />);
    expect(screen.getByText('Вход')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Пароль')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /войти/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const submitButton = screen.getByRole('button', { name: /войти/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/email обязателен/i)).toBeInTheDocument();
    });
  });

  it('shows validation error for invalid email', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const emailInput = screen.getByLabelText('Email');
    await user.type(emailInput, 'invalid-email');

    const submitButton = screen.getByRole('button', { name: /войти/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/некорректный формат email/i)).toBeInTheDocument();
    });
  });

  it('shows validation error for short password', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Пароль');

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, '123');

    const submitButton = screen.getByRole('button', { name: /войти/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/пароль должен содержать минимум 6 символов/i)).toBeInTheDocument();
    });
  });
});


