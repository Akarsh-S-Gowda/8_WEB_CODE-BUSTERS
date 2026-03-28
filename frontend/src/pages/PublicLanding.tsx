import { ArrowRight, GraduationCap, ShieldCheck, UserCog, Calendar, MapPin, Users, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PublicLanding() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Navbar with Admin Login */}
      <nav className="w-full flex justify-between items-center px-12 py-8">
        <div className="flex items-center gap-3">
          <div className="bg-primary-600 p-2.5 rounded-xl shadow-lg shadow-primary-200">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <span className="text-2xl font-black text-slate-900 tracking-tight">
            Exam<span className="text-primary-600">Portal</span>
          </span>
        </div>
        <Link 
          to="/sign-in" 
          className="group flex items-center gap-3 bg-white border border-slate-200 py-3 px-6 rounded-2xl shadow-sm hover:shadow-xl hover:border-primary-500 hover:-translate-y-0.5 transition-all duration-300"
        >
          <div className="bg-slate-100 p-1.5 rounded-lg group-hover:bg-primary-50 transition-colors">
            <UserCog className="w-5 h-5 text-slate-600 group-hover:text-primary-600" />
          </div>
          <span className="font-bold text-slate-700 group-hover:text-primary-700">Admin Console</span>
        </Link>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center p-6 -mt-20">
        <div className="text-center max-w-3xl mb-16 animate-in fade-in zoom-in duration-700">
          <h1 className="text-6xl font-black tracking-tight text-slate-900 mb-6 leading-tight">
            Smart Seat <span className="text-primary-600 bg-primary-50 px-4 py-1 rounded-2xl">Allocation</span>
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Revolutionizing examination management with automated seating algorithms and seamless invigilator assignments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 w-full max-w-6xl animate-in fade-in slide-in-from-bottom-12 duration-1000">
          
          {/* Student Grid Section */}
          <Link 
            to="/student-search" 
            className="group relative bg-white rounded-[40px] p-12 border border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-primary-100 hover:-translate-y-2 transition-all duration-500 overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-primary-50 rounded-full -z-0 transition-transform group-hover:scale-125 duration-700 opacity-50"></div>
            
            <div className="relative z-10">
              <div className="w-20 h-20 bg-primary-100 text-primary-600 rounded-[28px] flex items-center justify-center border-8 border-white shadow-lg mb-10 group-hover:rotate-6 transition-transform">
                <GraduationCap className="w-10 h-10" />
              </div>
              
              <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Students</h2>
              <p className="text-lg text-slate-500 mb-10 leading-relaxed min-h-[60px]">
                Search for your assigned hall and seat number. View your complete examination schedule with no login required.
              </p>
              
              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-primary-500" />
                  <span className="text-sm font-bold text-slate-600">Find Halls</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary-500" />
                  <span className="text-sm font-bold text-slate-600">View Schedule</span>
                </div>
              </div>

              <div className="flex items-center text-primary-600 font-black text-lg group-hover:text-primary-700">
                Access Portal <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
          </Link>

          {/* Invigilator Grid Section */}
          <Link 
            to="/invigilator-search" 
            className="group relative bg-slate-900 rounded-[40px] p-12 border border-slate-800 shadow-sm hover:shadow-2xl hover:shadow-slate-900/40 hover:-translate-y-2 transition-all duration-500 overflow-hidden text-white"
          >
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-slate-800 rounded-full -z-0 transition-transform group-hover:scale-125 duration-700 opacity-30"></div>
            
            <div className="relative z-10">
              <div className="w-20 h-20 bg-slate-800 text-white rounded-[28px] flex items-center justify-center border-8 border-slate-900 shadow-lg mb-10 group-hover:-rotate-6 transition-transform">
                <ShieldCheck className="w-10 h-10" />
              </div>
              
              <h2 className="text-4xl font-black mb-4 tracking-tight">Invigilators</h2>
              <p className="text-lg text-slate-400 mb-10 leading-relaxed min-h-[60px]">
                Search for your assigned invigilation duties, hall locations, and timings. No login required.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="bg-slate-800 p-4 rounded-2xl flex items-center gap-3">
                  <Users className="w-5 h-5 text-slate-300" />
                  <span className="text-sm font-bold text-slate-200">Duty List</span>
                </div>
                <div className="bg-slate-800 p-4 rounded-2xl flex items-center gap-3">
                  <Clock className="w-5 h-5 text-slate-300" />
                  <span className="text-sm font-bold text-slate-200">View Timings</span>
                </div>
              </div>

              <div className="flex items-center text-white font-black text-lg group-hover:text-slate-200">
                Access Portal <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
          </Link>
          
        </div>
      </main>
    </div>
  );
}
