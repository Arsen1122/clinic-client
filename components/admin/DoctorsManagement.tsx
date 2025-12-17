'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { DOCTORS_QUERY } from '@/lib/graphql/queries';
import { CREATE_DOCTOR_MUTATION } from '@/lib/graphql/mutations';

const daysOfWeek = [
  { value: 0, label: 'Воскресенье' },
  { value: 1, label: 'Понедельник' },
  { value: 2, label: 'Вторник' },
  { value: 3, label: 'Среда' },
  { value: 4, label: 'Четверг' },
  { value: 5, label: 'Пятница' },
  { value: 6, label: 'Суббота' },
];

export function DoctorsManagement() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    specialization: '',
    email: '',
    phoneNumber: '',
    schedule: [] as Array<{ dayOfWeek: number; startTime: string; endTime: string }>,
  });

  const { data, loading, error, refetch } = useQuery(DOCTORS_QUERY);

  const [createDoctor, { loading: creating }] = useMutation(CREATE_DOCTOR_MUTATION, {
    onCompleted: () => {
      alert('Врач успешно создан!');
      setShowForm(false);
      setFormData({
        firstName: '',
        lastName: '',
        specialization: '',
        email: '',
        phoneNumber: '',
        schedule: [],
      });
      refetch();
    },
    onError: (err) => {
      alert(`Ошибка: ${err.message}`);
    },
  });

  const handleAddScheduleDay = () => {
    setFormData({
      ...formData,
      schedule: [...formData.schedule, { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' }],
    });
  };

  const handleScheduleChange = (index: number, field: string, value: string | number) => {
    const newSchedule = [...formData.schedule];
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    setFormData({ ...formData, schedule: newSchedule });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.schedule.length === 0) {
      alert('Добавьте хотя бы один рабочий день');
      return;
    }
    await createDoctor({ variables: formData });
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

  const doctors = data?.doctors || [];

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-black">Управление врачами</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
        >
          {showForm ? 'Отмена' : '+ Добавить врача'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Имя *</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Фамилия *</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Специализация *</label>
              <input
                type="text"
                required
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Телефон *</label>
              <input
                type="tel"
                required
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Расписание *</label>
              <button
                type="button"
                onClick={handleAddScheduleDay}
                className="text-sm text-purple-600 hover:text-purple-700"
              >
                + Добавить день
              </button>
            </div>
            {formData.schedule.map((day, index) => (
              <div key={index} className="grid grid-cols-4 gap-2 mb-2">
                <select
                  value={day.dayOfWeek}
                  onChange={(e) => handleScheduleChange(index, 'dayOfWeek', parseInt(e.target.value))}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                >
                  {daysOfWeek.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  value={day.startTime}
                  onChange={(e) => handleScheduleChange(index, 'startTime', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                />
                <input
                  type="time"
                  value={day.endTime}
                  onChange={(e) => handleScheduleChange(index, 'endTime', e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      schedule: formData.schedule.filter((_, i) => i !== index),
                    });
                  }}
                  className="px-3 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full py-2 px-4 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
          >
            {creating ? 'Создание...' : 'Создать врача'}
          </button>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Имя</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Специализация</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Телефон</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Расписание</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Статус</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {doctors.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  Врачи не найдены
                </td>
              </tr>
            ) : (
              doctors.map((doctor: any) => (
                <tr key={doctor.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-black font-medium">
                    {doctor.firstName} {doctor.lastName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">{doctor.specialization}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">{doctor.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-black">{doctor.phoneNumber}</td>
                  <td className="px-6 py-4 text-black">
                    <div className="text-sm">
                      {doctor.schedule?.length > 0 ? (
                        doctor.schedule.map((s: any, idx: number) => (
                          <div key={idx} className="text-xs">
                            {daysOfWeek.find((d) => d.value === s.dayOfWeek)?.label}: {s.startTime} - {s.endTime}
                          </div>
                        ))
                      ) : (
                        <span className="text-gray-400">Не указано</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs rounded-full font-medium ${
                        doctor.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {doctor.isActive ? 'Активен' : 'Неактивен'}
                    </span>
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
