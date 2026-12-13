import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8">The page you're looking for could not be found.</p>
      <Link
        to="/"
        className="bg-primary text-white px-6 py-3 rounded-md hover:bg-primary-dark transition"
      >
        Go Home
      </Link>
    </div>
  );
}