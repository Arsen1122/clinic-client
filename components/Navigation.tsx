'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { setAuthToken } from '@/lib/apollo-client';
import { useRouter } from 'next/navigation';

export function Navigation() {
  const router = useRouter();
  const { user, isAuthenticated, clearAuth } = useAuthStore();

  const handleLogout = () => {
    setAuthToken(null);
    clearAuth();
    router.push('/login');
    router.refresh();
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-xl font-bold text-purple-600 underline">
              Клиника
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  href="/appointments"
                  className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Записаться
                </Link>
                <Link
                  href="/my-appointments"
                  className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Мои записи
                </Link>
                <Link
                  href="/profile"
                  className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Профиль
                </Link>
                {user?.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Админ панель
                  </Link>
                )}
              </>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {isAuthenticated && user ? (
              <>
                <span className="text-gray-700">
                  {user.firstName} {user.lastName}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-purple-600 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-purple-600 hover:text-purple-700 underline px-2 text-sm font-medium"
                >
                  Вход
                </Link>
                <span className="text-purple-600">/</span>
                <Link
                  href="/register"
                  className="text-purple-600 hover:text-purple-700 underline px-2 text-sm font-medium"
                >
                  Регистрация
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
