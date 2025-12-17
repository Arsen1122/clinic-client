'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { CREATE_APPOINTMENT_MUTATION } from '@/lib/graphql/mutations';
import { DOCTORS_QUERY, SERVICES_QUERY } from '@/lib/graphql/queries';
import { QueueDisplay } from './QueueDisplay';
import { AvailableTimeSlots } from './AvailableTimeSlots';

export function AppointmentBooking() {
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [selectedService, setSelectedService] = useState<string>('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { data: doctorsData, loading: doctorsLoading } = useQuery(DOCTORS_QUERY, {
    variables: { isActive: true },
  });

  const { data: servicesData, loading: servicesLoading } = useQuery(SERVICES_QUERY, {
    variables: { isActive: true },
  });

  const [createAppointment, { loading }] = useMutation(CREATE_APPOINTMENT_MUTATION, {
    onCompleted: (data: any) => {
      setSuccess(
        `Запись создана! Ваш номер в очереди: ${data.createAppointment.queueNumber}`
      );
      setError('');
      setSelectedDoctor('');
      setSelectedService('');
      setAppointmentDate('');
      setAppointmentTime('');
      setNotes('');
    },
    onError: (err) => {
      setError(err.message);
      setSuccess('');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedDoctor || !selectedService || !appointmentDate || !appointmentTime) {
      setError('Пожалуйста, заполните все обязательные поля');
      return;
    }

    await createAppointment({
      variables: {
        doctorId: selectedDoctor,
        serviceId: selectedService,
        appointmentDate,
        appointmentTime,
        notes: notes || null,
      },
    });
  };


  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-8 text-black">Запись на прием</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-6">
            {error && (
              <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded">
                {success}
              </div>
            )}

            <div>
              <label htmlFor="doctor" className="block text-sm font-medium mb-1 text-black">
                Врач *
              </label>
              <select
                id="doctor"
                value={selectedDoctor}
                onChange={(e) => {
                  setSelectedDoctor(e.target.value);
                  setAppointmentTime('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                required
              >
                <option value="">Выберите врача</option>
                {doctorsData?.doctors?.map((doctor: any) => (
                  <option key={doctor.id} value={doctor.id}>
                    Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="service" className="block text-sm font-medium mb-1 text-black">
                Услуга *
              </label>
              <select
                id="service"
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                required
              >
                <option value="">Выберите услугу</option>
                {servicesData?.services?.map((service: any) => (
                  <option key={service.id} value={service.id}>
                    {service.name} - {service.price}₽ ({service.duration} мин)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="date" className="block text-sm font-medium mb-1 text-black">
                Дата *
              </label>
              <input
                type="date"
                id="date"
                value={appointmentDate}
                onChange={(e) => {
                  setAppointmentDate(e.target.value);
                  setAppointmentTime('');
                }}
                min={today}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                required
              />
            </div>

            {selectedDoctor && selectedService && appointmentDate && (
              <AvailableTimeSlots
                doctorId={selectedDoctor}
                serviceId={selectedService}
                date={appointmentDate}
                onTimeSelect={setAppointmentTime}
                selectedTime={appointmentTime}
              />
            )}

            <div>
              <label htmlFor="notes" className="block text-sm font-medium mb-1 text-black">
                Примечания
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                placeholder="Дополнительная информация..."
              />
            </div>

            <button
              type="submit"
              disabled={loading || !selectedDoctor || !selectedService || !appointmentDate || !appointmentTime}
              className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Создание записи...' : 'Записаться на прием'}
            </button>
          </form>
        </div>

        <div>
          {selectedDoctor && appointmentDate && (
            <QueueDisplay doctorId={selectedDoctor} date={appointmentDate} />
          )}
        </div>
      </div>
    </div>
  );
}
