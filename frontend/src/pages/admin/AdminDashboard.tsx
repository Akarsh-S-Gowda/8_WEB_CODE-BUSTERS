import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, UserCog, Building2, Calendar, FileDown, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Stats {
  totalStudents: number;
  totalHalls: number;
  totalExams: number;
  totalInvigilators: number;
  totalSeats: number;
  utilization: number;
}

export default function AdminDashboard() {
  const location = useLocation();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/stats/stats');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    if (location.pathname === '/admin') {
      fetchStats();
    }
  }, [location.pathname]);

  const navItems = [
    { name: 'Overview', path: '/admin', icon: LayoutDashboard },
    { name: 'Exams', path: '/admin/exams', icon: Calendar },
    { name: 'Halls', path: '/admin/halls', icon: Building2 },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Invigilators', path: '/admin/invigilators', icon: UserCog },
  ];

  return (
    <div className="flex flex-1">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:block px-4 py-8">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 px-3">Menu</h2>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                  ? 'bg-primary-50 text-primary-700' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`mr-3 flex-shrink-0 h-5 w-5 ${isActive ? 'text-primary-600' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 bg-slate-50 overflow-y-auto">
        {location.pathname === '/admin' ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard Overview</h1>
              <p className="mt-1 text-sm text-slate-500">Manage exams, halls, and track seat allocations.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                    <Calendar className="h-12 w-12 text-slate-900" />
                  </div>
                  <h3 className="text-slate-500 font-medium text-sm">Total Exams</h3>
                  {loading ? (
                    <Loader2 className="mt-2 h-6 w-6 animate-spin text-primary-500" />
                  ) : (
                    <p className="mt-2 text-3xl font-bold text-slate-900">{stats?.totalExams || 0}</p>
                  )}
               </div>
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                    <Building2 className="h-12 w-12 text-slate-900" />
                  </div>
                  <h3 className="text-slate-500 font-medium text-sm">Active Halls</h3>
                  {loading ? (
                    <Loader2 className="mt-2 h-6 w-6 animate-spin text-primary-500" />
                  ) : (
                    <p className="mt-2 text-3xl font-bold text-slate-900">{stats?.totalHalls || 0}</p>
                  )}
               </div>
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                    <Users className="h-12 w-12 text-slate-900" />
                  </div>
                  <h3 className="text-slate-500 font-medium text-sm">Registered Students</h3>
                  {loading ? (
                    <Loader2 className="mt-2 h-6 w-6 animate-spin text-primary-500" />
                  ) : (
                    <p className="mt-2 text-3xl font-bold text-slate-900">{stats?.totalStudents || 0}</p>
                  )}
               </div>
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                    <LayoutDashboard className="h-12 w-12 text-slate-900" />
                  </div>
                  <h3 className="text-slate-500 font-medium text-sm">Total Allocations</h3>
                  {loading ? (
                    <Loader2 className="mt-2 h-6 w-6 animate-spin text-primary-500" />
                  ) : (
                    <p className="mt-2 text-3xl font-bold text-slate-900">{stats?.totalSeats || 0}</p>
                  )}
               </div>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mt-8 flex flex-col items-center justify-center text-center">
              <div className="h-20 w-20 bg-primary-50 rounded-full flex items-center justify-center mb-4">
                <FileDown className="h-10 w-10 text-primary-500" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Fast Actions</h2>
              <p className="text-slate-500 mt-2 max-w-md">Quickly import your student data or set up a new exam to get the automatic seat allocation engine working.</p>
              <div className="mt-6 flex space-x-4">
                <Link to="/admin/students" className="px-5 py-2.5 bg-slate-900 text-white rounded-xl shadow-[0_4px_14px_0_rgba(0,0,0,0.2)] hover:shadow-lg hover:-translate-y-0.5 transition-all">Import Students</Link>
                <Link to="/admin/exams" className="px-5 py-2.5 bg-white text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 hover:-translate-y-0.5 transition-all">Create Exam</Link>
              </div>
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
}
