'use client';

import { useQuery, useMutation } from '@apollo/client/react';
import { MY_APPOINTMENTS_QUERY } from '@/lib/graphql/queries';
import { CANCEL_APPOINTMENT_MUTATION } from '@/lib/graphql/mutations';
import { AppointmentStatus } from '@/lib/graphql/types';

const statusLabels: Record<AppointmentStatus, string> = {
  PENDING: 'Ожидает подтверждения',
  CONFIRMED: 'Подтверждена',
  IN_PROGRESS: 'В процессе',
  COMPLETED: 'Завершена',
  CANCELLED: 'Отменена',
  NO_SHOW: 'Не явился',
};

export function MyAppointments() {
  const { data, loading, error, refetch } = useQuery(MY_APPOINTMENTS_QUERY);

  const [cancelAppointment] = useMutation(CANCEL_APPOINTMENT_MUTATION, {
    optimisticResponse: (variables) => ({
      cancelAppointment: {
        __typename: 'Appointment',
        id: variables.id,
        status: 'CANCELLED' as const,
        cancellationReason: variables.cancellationReason || null,
      },
    }),
    update: (cache, { data }) => {
      if (data?.cancelAppointment) {
        cache.modify({
          fields: {
            myAppointments(existingAppointments = [], { readField }) {
              return existingAppointments.filter(
                (apt: any) => readField('id', apt) !== data.cancelAppointment.id
              );
            },
          },
        });
      }
    },
    onCompleted: () => {
      refetch();
    },
    onError: (err) => {
      alert(`Ошибка: ${err.message}`);
      refetch();
    },
  });

  const handleCancel = async (id: string) => {
    if (!confirm('Вы уверены, что хотите отменить запись?')) {
      return;
    }
    await cancelAppointment({
      variables: { id, cancellationReason: 'Отменено пациентом' },
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-black">Загрузка...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">Ошибка: {error.message}</p>
        </div>
      </div>
    );
  }

  const appointments = data?.myAppointments || [];

  if (appointments.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold mb-8 text-black">Мои записи</h1>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p className="text-gray-600">У вас пока нет записей</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-8 text-black">Мои записи</h1>
      <div className="space-y-4">
        {appointments.map((appointment: any) => (
          <div
            key={appointment.id}
            className="bg-white p-6 rounded-lg shadow-md"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold text-black">
                  {appointment.doctor.firstName} {appointment.doctor.lastName}
                </h2>
                <p className="text-sm text-gray-600">{appointment.doctor.specialization}</p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm ${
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
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <p className="text-sm text-black">Дата</p>
                <p className="font-semibold text-black">{appointment.appointmentDate}</p>
              </div>
              <div>
                <p className="text-sm text-black">Время</p>
                <p className="font-semibold text-black">{appointment.appointmentTime}</p>
              </div>
              <div>
                <p className="text-sm text-black">Номер в очереди</p>
                <p className="font-semibold text-black">#{appointment.queueNumber}</p>
              </div>
              <div>
                <p className="text-sm text-black">Услуга</p>
                <p className="font-semibold text-black">{appointment.service.name}</p>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-black">
                  Длительность: {appointment.service.duration} мин
                </p>
                <p className="text-sm text-black">
                  Стоимость: {appointment.service.price}₽
                </p>
              </div>
              {appointment.status !== 'COMPLETED' &&
                appointment.status !== 'CANCELLED' &&
                appointment.status !== 'NO_SHOW' && (
                  <button
                    onClick={() => handleCancel(appointment.id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    Отменить
                  </button>
                )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
