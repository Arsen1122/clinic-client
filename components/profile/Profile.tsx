'use client';

import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { ME_QUERY, MY_APPOINTMENTS_QUERY } from '@/lib/graphql/queries';
import { useAuthStore } from '@/store/authStore';

export function Profile() {
  const user = useAuthStore((state) => state.user);
  const { data, loading, error } = useQuery(ME_QUERY, {
    skip: !!user,
  });

  const { data: appointmentsData } = useQuery(MY_APPOINTMENTS_QUERY, {
    skip: !user && !data?.me,
  });

  const profileData = user || data?.me;
  const appointments = appointmentsData?.myAppointments || [];

  // Статистика
  const stats = {
    total: appointments.length,
    completed: appointments.filter((apt: any) => apt.status === 'COMPLETED').length,
    pending: appointments.filter((apt: any) => apt.status === 'PENDING' || apt.status === 'CONFIRMED').length,
    cancelled: appointments.filter((apt: any) => apt.status === 'CANCELLED').length,
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center py-12">
          <p className="text-gray-600">Загрузка...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">Ошибка: {error.message}</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-black">Нет данных профиля</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8 text-black">Профиль</h1>

      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p className="text-sm text-gray-600 mb-1">Всего записей</p>
          <p className="text-3xl font-bold text-purple-600">{stats.total}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p className="text-sm text-gray-600 mb-1">Завершено</p>
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p className="text-sm text-gray-600 mb-1">Ожидают</p>
          <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p className="text-sm text-gray-600 mb-1">Отменено</p>
          <p className="text-3xl font-bold text-red-600">{stats.cancelled}</p>
        </div>
      </div>

      {/* Информация о профиле */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-bold mb-6 text-black">Личная информация</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600 mb-1">Имя</p>
            <p className="text-lg font-semibold text-black">
              {profileData.firstName} {profileData.lastName}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Email</p>
            <p className="text-lg text-black">{profileData.email}</p>
          </div>
          {profileData.username && (
            <div>
              <p className="text-sm text-gray-600 mb-1">Имя пользователя</p>
              <p className="text-lg text-black">{profileData.username}</p>
            </div>
          )}
          {profileData.phoneNumber && (
            <div>
              <p className="text-sm text-gray-600 mb-1">Телефон</p>
              <p className="text-lg text-black">{profileData.phoneNumber}</p>
            </div>
          )}
          {profileData.dateOfBirth && (
            <div>
              <p className="text-sm text-gray-600 mb-1">Дата рождения</p>
              <p className="text-lg text-black">
                {new Date(profileData.dateOfBirth).toLocaleDateString('ru-RU')}
              </p>
            </div>
          )}
          <div>
            <p className="text-sm text-gray-600 mb-1">Роль</p>
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                profileData.role === 'ADMIN'
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {profileData.role === 'ADMIN' ? 'Администратор' : 'Пациент'}
            </span>
          </div>
        </div>
      </div>

      {/* Последние записи */}
      {appointments.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-6 text-black">Последние записи</h2>
          <div className="space-y-4">
            {appointments.slice(0, 5).map((appointment: any) => (
              <div
                key={appointment.id}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-black">
                      {appointment.doctor.firstName} {appointment.doctor.lastName}
                    </p>
                    <p className="text-sm text-gray-600">{appointment.doctor.specialization}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {appointment.appointmentDate} в {appointment.appointmentTime}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        appointment.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-800'
                          : appointment.status === 'CANCELLED'
                          ? 'bg-red-100 text-red-800'
                          : appointment.status === 'IN_PROGRESS'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {appointment.status}
                    </span>
                    <p className="text-sm text-gray-600 mt-1">
                      Очередь: #{appointment.queueNumber}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
