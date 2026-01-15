import { redirect } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    redirect('/invoices');
  } else {
    redirect('/login');
  }
}
