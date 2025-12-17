'use client';

import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@apollo/client/react';
import { APPOINTMENTS_QUERY, DOCTOR_QUERY, SERVICE_QUERY } from '@/lib/graphql/queries';

interface AvailableTimeSlotsProps {
  doctorId: string;
  serviceId: string;
  date: string;
  onTimeSelect: (time: string) => void;
  selectedTime: string;
}

function generateTimeSlots(startTime: string, endTime: string, intervalMinutes: number = 30): string[] {
  const slots: string[] = [];
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);

  let currentHour = startHour;
  let currentMin = startMin;

  while (
    currentHour < endHour ||
    (currentHour === endHour && currentMin < endMin)
  ) {
    const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
    slots.push(timeStr);

    currentMin += intervalMinutes;
    if (currentMin >= 60) {
      currentMin = 0;
      currentHour += 1;
    }
  }

  return slots;
}

export function AvailableTimeSlots({
  doctorId,
  serviceId,
  date,
  onTimeSelect,
  selectedTime,
}: AvailableTimeSlotsProps) {
  const [serviceDuration, setServiceDuration] = useState(30);

  const { data: doctorData } = useQuery(DOCTOR_QUERY, {
    variables: { id: doctorId },
    skip: !doctorId,
  });

  const { data: appointmentsData } = useQuery(APPOINTMENTS_QUERY, {
    variables: {
      doctorId,
      date,
    },
    skip: !doctorId || !date,
  });

  const { data: serviceData } = useQuery(SERVICE_QUERY, {
    variables: { id: serviceId },
    skip: !serviceId,
  });

  useEffect(() => {
    if (serviceData?.service) {
      setServiceDuration(serviceData.service.duration);
    }
  }, [serviceData]);

  const dayOfWeek = useMemo(() => {
    if (!date) return null;
    const selectedDate = new Date(date);
    return selectedDate.getDay();
  }, [date]);

  const doctorSchedule = useMemo(() => {
    if (!doctorData?.doctor || dayOfWeek === null) return null;
    return doctorData.doctor.schedule.find((s: any) => s.dayOfWeek === dayOfWeek);
  }, [doctorData, dayOfWeek]);

  const bookedSlots = useMemo(() => {
    if (!appointmentsData?.appointments) return new Set<string>();
    const slots = new Set<string>();
    
    appointmentsData.appointments.forEach((apt: any) => {
      if (apt.status !== 'CANCELLED' && apt.status !== 'COMPLETED' && apt.status !== 'NO_SHOW') {
        const [startHour, startMin] = apt.appointmentTime.split(':').map(Number);
        const duration = apt.service?.duration || 30;
        
        let currentHour = startHour;
        let currentMin = startMin;
        let minutesRemaining = duration;
        
        while (minutesRemaining > 0) {
          const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`;
          slots.add(timeStr);
          
          const slotMinutes = Math.min(30, minutesRemaining);
          currentMin += slotMinutes;
          minutesRemaining -= slotMinutes;
          
          if (currentMin >= 60) {
            currentMin = 0;
            currentHour += 1;
          }
        }
      }
    });
    
    return slots;
  }, [appointmentsData]);


  const isPastTime = useMemo(() => {
    if (!date) return new Set<string>();
    const now = new Date();
    const selectedDate = new Date(date);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const selected = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate()
    );
    
    const pastSlots = new Set<string>();
    

    if (selected.getTime() === today.getTime()) {
      const currentHour = now.getHours();
      const currentMin = now.getMinutes();
      const currentMinutes = currentHour * 60 + currentMin;
      

      if (doctorSchedule) {
        const allSlots = generateTimeSlots(
          doctorSchedule.startTime,
          doctorSchedule.endTime,
          30
        );
        
        allSlots.forEach((slot) => {
          const [slotHour, slotMin] = slot.split(':').map(Number);
          const slotMinutes = slotHour * 60 + slotMin;
          if (slotMinutes < currentMinutes) {
            pastSlots.add(slot);
          }
        });
      }
    } else if (selected < today) {

      if (doctorSchedule) {
        const allSlots = generateTimeSlots(
          doctorSchedule.startTime,
          doctorSchedule.endTime,
          30
        );
        allSlots.forEach((slot) => pastSlots.add(slot));
      }
    }
    
    return pastSlots;
  }, [date, doctorSchedule]);


  const allTimeSlots = useMemo(() => {
    if (!doctorSchedule) return [];
    return generateTimeSlots(
      doctorSchedule.startTime,
      doctorSchedule.endTime,
      30
    );
  }, [doctorSchedule]);


  const isSlotAvailable = useMemo(() => {
    if (!doctorSchedule || !serviceDuration) return new Set<string>();
    const available = new Set<string>();
    
    allTimeSlots.forEach((slot) => {
      if (bookedSlots.has(slot)) return;
      if (isPastTime.has(slot)) return;
      
      const [slotHour, slotMin] = slot.split(':').map(Number);
      const [endHour, endMin] = doctorSchedule.endTime.split(':').map(Number);
      
      const slotMinutes = slotHour * 60 + slotMin;
      const endMinutes = endHour * 60 + endMin;
      const slotEndMinutes = slotMinutes + serviceDuration;
      
      if (slotEndMinutes <= endMinutes) {
        available.add(slot);
      }
    });
    
    return available;
  }, [allTimeSlots, bookedSlots, isPastTime, doctorSchedule, serviceDuration]);

  if (!doctorId || !date) {
    return (
      <div className="p-4 bg-gray-50 rounded-lg">
        <p className="text-black text-sm">Выберите врача и дату для просмотра доступного времени</p>
      </div>
    );
  }

  if (!doctorSchedule) {
    return (
      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <p className="text-yellow-800 text-sm">
          Врач не работает в выбранный день недели
        </p>
      </div>
    );
  }

  if (allTimeSlots.length === 0) {
    return (
      <div className="p-4 bg-red-50 rounded-lg border border-red-200">
        <p className="text-red-800 text-sm">Нет доступного времени на эту дату</p>
      </div>
    );
  }

  const getSlotStyle = (time: string) => {

    if (isPastTime.has(time)) {
      return 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-60';
    }
    

    if (bookedSlots.has(time)) {
      return 'bg-red-200 text-red-800 cursor-not-allowed opacity-80';
    }
    

    if (selectedTime === time) {
      return 'bg-blue-600 text-white hover:bg-blue-700';
    }
    

    if (isSlotAvailable.has(time)) {
      return 'bg-gray-100 text-black hover:bg-gray-200';
    }
    

    return 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-60';
  };

  const isSlotClickable = (time: string) => {
    return !isPastTime.has(time) && !bookedSlots.has(time) && isSlotAvailable.has(time);
  };

  return (
    <div className="p-4 bg-white rounded-lg border border-gray-200">
      <h4 className="text-lg font-semibold mb-3 text-black">Доступное время</h4>
      <div className="grid grid-cols-4 gap-2">
        {allTimeSlots.map((time) => (
          <button
            key={time}
            type="button"
            onClick={() => {
              if (isSlotClickable(time)) {
                onTimeSelect(time);
              }
            }}
            disabled={!isSlotClickable(time)}
            className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${getSlotStyle(time)}`}
            title={
              isPastTime.has(time)
                ? 'Время прошло'
                : bookedSlots.has(time)
                ? 'Время занято'
                : isSlotAvailable.has(time)
                ? 'Доступно'
                : 'Недоступно'
            }
          >
            {time}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-1">
        <p className="text-xs text-gray-600">
          Рабочее время: {doctorSchedule.startTime} - {doctorSchedule.endTime}
        </p>
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-gray-100 border border-gray-300 rounded"></div>
            <span className="text-gray-600">Доступно</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-200 rounded"></div>
            <span className="text-gray-600">Занято</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-gray-300 rounded"></div>
            <span className="text-gray-600">Прошло</span>
          </div>
        </div>
      </div>
    </div>
  );
}
