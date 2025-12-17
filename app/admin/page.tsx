import { AdminPanel } from '@/components/admin/AdminPanel';
import { Navigation } from '@/components/Navigation';

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="py-8">
        <AdminPanel />
      </div>
    </div>
  );
}

