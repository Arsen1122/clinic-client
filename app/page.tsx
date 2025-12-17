'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { useAuthStore } from '@/store/authStore';

export default function Home() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const handleAppointmentClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isAuthenticated) {
      e.preventDefault();
      router.push('/login');
    }
  };

  const handleMyAppointmentsClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isAuthenticated) {
      e.preventDefault();
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Добро пожаловать в систему онлайн-очереди
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Записывайтесь на прием к врачам онлайн и отслеживайте свою очередь в реальном времени
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/appointments"
              onClick={handleAppointmentClick}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
            >
              Записаться на прием
            </Link>
            <Link
              href="/my-appointments"
              onClick={handleMyAppointmentsClick}
              className="px-6 py-3 bg-white text-blue-600 border border-blue-600 rounded-md hover:bg-blue-50 font-medium"
            >
              Мои записи
            </Link>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-2">Онлайн запись</h3>
            <p className="text-gray-600">
              Выберите врача, услугу и удобное время для записи на прием
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-2">Реалтайм очередь</h3>
            <p className="text-gray-600">
              Отслеживайте свою очередь в реальном времени через WebSocket
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold mb-2">Управление записями</h3>
            <p className="text-gray-600">
              Просматривайте и отменяйте свои записи в любое время
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
