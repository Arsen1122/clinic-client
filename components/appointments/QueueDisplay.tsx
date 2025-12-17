'use client';

import { useSubscription } from '@apollo/client/react';
import { QUEUE_UPDATED_SUBSCRIPTION } from '@/lib/graphql/subscriptions';
import { QueueStatus } from '@/lib/graphql/types';

interface QueueDisplayProps {
  doctorId: string;
  date: string;
}

export function QueueDisplay({ doctorId, date }: QueueDisplayProps) {
  const { data, loading, error } = useSubscription<{ queueUpdated: QueueStatus }>(
    QUEUE_UPDATED_SUBSCRIPTION,
    {
      variables: { doctorId, date },
      skip: !doctorId || !date,
    }
  );

  if (loading) {
    return (
      <div className="p-4 bg-white rounded-lg shadow-md">
        <p className="text-black">Загрузка очереди...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600">Ошибка загрузки очереди: {error.message}</p>
      </div>
    );
  }

  if (!data?.queueUpdated) {
    return (
      <div className="p-4 bg-white rounded-lg shadow-md">
        <p className="text-black">Нет данных об очереди</p>
      </div>
    );
  }

  const queue = data.queueUpdated;

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4 text-black">
        Очередь: {queue.doctor.firstName} {queue.doctor.lastName}
      </h3>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-black">Текущий номер</p>
          <p className="text-2xl font-bold text-blue-600">
            {queue.currentQueueNumber ?? '—'}
          </p>
        </div>
        <div className="p-4 bg-green-50 rounded-lg">
          <p className="text-sm text-black">Всего в очереди</p>
          <p className="text-2xl font-bold text-green-600">{queue.totalInQueue}</p>
        </div>
        <div className="p-4 bg-yellow-50 rounded-lg">
          <p className="text-sm text-black">Ожидание (мин)</p>
          <p className="text-2xl font-bold text-yellow-600">
            {queue.estimatedWaitTime ?? '—'}
          </p>
        </div>
      </div>
      <div>
        <h4 className="font-semibold mb-2 text-black">Записи в очереди:</h4>
        <div className="space-y-2">
          {queue.appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="p-3 border border-gray-200 rounded-lg flex justify-between items-center"
            >
              <div>
                <span className="font-semibold text-black">#{appointment.queueNumber}</span>
                <span className="ml-2 text-black">
                  {appointment.patient.firstName} {appointment.patient.lastName}
                </span>
                <span className="ml-2 text-sm text-black">
                  {appointment.appointmentTime}
                </span>
              </div>
              <span
                className={`px-2 py-1 rounded text-xs ${
                  appointment.status === 'IN_PROGRESS'
                    ? 'bg-blue-100 text-blue-800'
                    : appointment.status === 'COMPLETED'
                    ? 'bg-green-100 text-green-800'
                    : appointment.status === 'CANCELLED'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {appointment.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
