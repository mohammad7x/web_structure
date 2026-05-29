import { Metadata } from 'next';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Dashboard | Caroline',
  description: 'Manage store operations.',
};

export default function AdminPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-white mb-8">Fulfillment Dashboard</h1>
      <AdminDashboardClient />
    </div>
  );
}
