'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { APPOINTMENTS_QUERY } from '@/lib/graphql/queries';
import { UPDATE_APPOINTMENT_STATUS_MUTATION } from '@/lib/graphql/mutations';
import { AppointmentStatus } from '@/lib/graphql/types';

const statusLabels: Record<AppointmentStatus, string> = {
  PENDING: 'Ожидает подтверждения',
  CONFIRMED: 'Подтверждена',
  IN_PROGRESS: 'В процессе',
  COMPLETED: 'Завершена',
  CANCELLED: 'Отменена',
  NO_SHOW: 'Не явился',
};

const statusOptions: { value: AppointmentStatus; label: string }[] = [
  { value: 'PENDING', label: 'Ожидает подтверждения' },
  { value: 'CONFIRMED', label: 'Подтверждена' },
  { value: 'IN_PROGRESS', label: 'В процессе' },
  { value: 'COMPLETED', label: 'Завершена' },
  { value: 'CANCELLED', label: 'Отменена' },
  { value: 'NO_SHOW', label: 'Не явился' },
];

export function AppointmentsManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'ALL'>('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const { data, loading, error, refetch } = useQuery(APPOINTMENTS_QUERY);

  const [updateStatus] = useMutation(UPDATE_APPOINTMENT_STATUS_MUTATION, {
    onCompleted: () => {
      refetch();
    },
    onError: (err) => {
      alert(`Ошибка: ${err.message}`);
    },
  });

  const appointments = useMemo(() => {
    if (!data?.appointments) return [];
    
    return data.appointments.filter((apt: any) => {
      const matchesSearch = 
        !searchTerm ||
        `${apt.patient.firstName} ${apt.patient.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${apt.doctor.firstName} ${apt.doctor.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'ALL' || apt.status === statusFilter;
      const matchesDate = !dateFilter || apt.appointmentDate === dateFilter;
      
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [data, searchTerm, statusFilter, dateFilter]);

  const handleStatusChange = async (appointmentId: string, newStatus: AppointmentStatus) => {
    if (!confirm('Изменить статус записи?')) return;
    
    await updateStatus({
      variables: {
        id: appointmentId,
        status: newStatus,
      },
    });
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-center py-8">
          <p className="text-gray-600">Загрузка...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">Ошибка: {error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-black">Управление записями</h2>
        <div className="text-sm text-gray-600">
          Всего: <span className="font-semibold">{appointments.length}</span>
        </div>
      </div>

      {/* Фильтры */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Поиск</label>
          <input
            type="text"
            placeholder="Поиск по пациенту или врачу..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Статус</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AppointmentStatus | 'ALL')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
          >
            <option value="ALL">Все статусы</option>
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Дата</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
          />
        </div>
      </div>

      {/* Таблица */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Пациент
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Врач
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Дата/Время
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Услуга
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Очередь
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Статус
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Действия
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {appointments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                  Записи не найдены
                </td>
              </tr>
            ) : (
              appointments.map((appointment: any) => (
                <tr key={appointment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-black">
                    <div className="font-medium">
                      {appointment.patient.firstName} {appointment.patient.lastName}
                    </div>
                    {appointment.patient.email && (
                      <div className="text-sm text-gray-500">{appointment.patient.email}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">
                    <div className="font-medium">
                      {appointment.doctor.firstName} {appointment.doctor.lastName}
                    </div>
                    <div className="text-sm text-gray-500">{appointment.doctor.specialization}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">
                    <div>{appointment.appointmentDate}</div>
                    <div className="text-sm text-gray-500">{appointment.appointmentTime}</div>
                  </td>
                  <td className="px-6 py-4 text-black">
                    <div className="font-medium">{appointment.service.name}</div>
                    <div className="text-sm text-gray-500">{appointment.service.duration} мин</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">
                    <span className="font-semibold">#{appointment.queueNumber}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs rounded-full font-medium ${
                        appointment.status === 'COMPLETED'
                          ? 'bg-green-100 text-green-800'
                          : appointment.status === 'CANCELLED' || appointment.status === 'NO_SHOW'
                          ? 'bg-red-100 text-red-800'
                          : appointment.status === 'IN_PROGRESS'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {statusLabels[appointment.status as AppointmentStatus]}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <select
                      value={appointment.status}
                      onChange={(e) =>
                        handleStatusChange(appointment.id, e.target.value as AppointmentStatus)
                      }
                      className="px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black text-xs"
                    >
                      {statusOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
