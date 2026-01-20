import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
      <div className="bg-white rounded-lg p-8 shadow max-w-md text-gray-800">
        <h1 className="text-3xl font-bold mb-2">404 — Not Found</h1>
        <p className="mb-4">The page you are looking for doesn't exist.</p>
        <div className="flex gap-3">
          <Link to="/" className="px-4 py-2 bg-indigo-600 text-white rounded">Home</Link>
          <Link to="/auth" className="px-4 py-2 border rounded text-gray-700">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
