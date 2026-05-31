import { Link, Outlet } from 'react-router-dom';
import { useMe, useLogout } from '../hooks/useAuth';

export default function Layout() {
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-brand-700">
          <span className="text-2xl">🛡️</span>
          Spamslay
        </Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
                Dashboard
              </Link>
              <button
                onClick={() => logout.mutate()}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-600 hover:text-gray-900">
                Login
              </Link>
              <Link
                to="/signup"
                className="text-sm bg-brand-600 text-white px-4 py-1.5 rounded-md hover:bg-brand-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-gray-200 px-4 py-6 text-center text-sm text-gray-500">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-x-6 gap-y-2">
          <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
          <Link to="/terms" className="hover:underline">Terms of Service</Link>
          <span>&copy; {new Date().getFullYear()} Spamslay</span>
        </div>
      </footer>
    </div>
  );
}
