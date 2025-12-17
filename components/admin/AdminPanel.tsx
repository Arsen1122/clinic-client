'use client';

import { useState } from 'react';
import { AppointmentsManagement } from './AppointmentsManagement';
import { DoctorsManagement } from './DoctorsManagement';
import { ServicesManagement } from './ServicesManagement';

type TabType = 'appointments' | 'doctors' | 'services';

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState<TabType>('appointments');

  const tabs = [
    { id: 'appointments' as TabType, label: 'Записи', count: null },
    { id: 'doctors' as TabType, label: 'Врачи', count: null },
    { id: 'services' as TabType, label: 'Услуги', count: null },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8 text-black">Админ панель</h1>

      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                py-4 px-1 border-b-2 font-medium text-sm transition-colors
                ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }
              `}
            >
              {tab.label}
              {tab.count !== null && (
                <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div>
        {activeTab === 'appointments' && <AppointmentsManagement />}
        {activeTab === 'doctors' && <DoctorsManagement />}
        {activeTab === 'services' && <ServicesManagement />}
      </div>
    </div>
  );
}
