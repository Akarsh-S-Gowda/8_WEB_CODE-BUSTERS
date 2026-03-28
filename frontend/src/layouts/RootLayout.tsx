import { Outlet, Link } from 'react-router-dom';
import { UserButton, SignedIn, SignedOut } from '@clerk/clerk-react';

export default function RootLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">S</div>
              <Link to="/" className="font-bold text-xl text-slate-800 tracking-tight">SmartSeat</Link>
            </div>
            <div className="flex items-center space-x-4">
              <SignedIn>
                <div className="hidden sm:block mr-2 px-3 py-1 bg-slate-100 rounded-full text-sm font-medium text-slate-600">
                  Active Session
                </div>
                <UserButton afterSignOutUrl="/" />
              </SignedIn>
              <SignedOut>
                <Link to="/sign-in" className="px-5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm font-medium hover:bg-slate-800 transition shadow-[0_2px_10px_0_rgba(0,0,0,0.1)]">Admin Login</Link>
              </SignedOut>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}
