'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ItemsList } from '@/components/items/items-list';
import { useLogout, useCurrentUser } from '@/lib/hooks/use-auth';

export default function DashboardPage() {
  const router = useRouter();
  const logout = useLogout();
  const user = useCurrentUser();

  useEffect(() => {
    if (!localStorage.getItem('access_token')) {
      router.push('/login');
    }
  }, [router]);

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Cyber Aggregation Platform
              </h1>
              <p className="text-sm text-gray-600">
                Welcome back, {user.username}
              </p>
            </div>
            <button
              onClick={logout}
              className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ItemsList />
      </main>
    </div>
  );
}
