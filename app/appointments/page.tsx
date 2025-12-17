'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppointmentBooking } from '@/components/appointments/AppointmentBooking';
import { Navigation } from '@/components/Navigation';
import { useAuthStore } from '@/store/authStore';

export default function AppointmentsPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {

    if (hasHydrated) {
      setIsChecking(false);
      if (!isAuthenticated) {
        router.push('/login');
      }
    }
  }, [isAuthenticated, hasHydrated, router]);


  if (isChecking || !hasHydrated) {
    return null;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="py-8">
        <AppointmentBooking />
      </div>
    </div>
  );
}
