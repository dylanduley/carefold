import { Link } from 'react-router';
import { Card } from '../components/ui';

export default function NotFound() {
  return (
    <Card className="px-6 py-16 text-center">
      <p className="text-5xl font-semibold text-brand-700">404</p>
      <h1 className="mt-3 text-lg font-semibold text-ink">Page not found</h1>
      <p className="mt-1 text-slate-500">That page doesn’t exist in this demo.</p>
      <Link to="/" className="mt-6 inline-block text-sm font-medium text-brand-700 hover:underline">
        Back to Home
      </Link>
    </Card>
  );
}
