import { useState, useEffect } from 'react';
import { ShieldCheck, Calendar, Download, MapPin, BookOpen, Clock, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useUser, useAuth } from '@clerk/clerk-react';

interface Duty {
  id: string;
  exam: {
    subject: string;
    date: string;
    startTime: string;
    endTime: string;
  };
  hall: {
    name: string;
  };
  invigilator: {
    user: {
      email: string;
    };
  };
}

export default function InvigilatorDashboard() {
  const { user } = useUser();
  const { getToken } = useAuth();
  const [duties, setDuties] = useState<Duty[]>([]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDuties = async () => {
      try {
        const token = await getToken();
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/invigilators/my-duties`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          setDuties(data);
        } else {
          console.error("Unexpected response format:", data);
          setDuties([]);
        }
      } catch (err) {
        console.error("Error fetching duties:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDuties();
    }
  }, [user, getToken]);

  const toggleAvailability = async () => {
    try {
      const token = await getToken();
      await fetch(`${import.meta.env.VITE_API_URL}/api/invigilators/availability`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ availability: !isAvailable })
      });
      setIsAvailable(!isAvailable);
      toast.success(`Availability changed to ${!isAvailable ? 'Available' : 'Unavailable'}`);
    } catch (err) {
      toast.error("Failed to update availability");
    }
  };

  const formatTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return "TBA";
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return "TBA";
    }
  };

  return (
    <div className="flex-1 p-8 bg-slate-50 min-h-screen flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="p-8 border-b border-slate-50">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Your Invigilation Assignment</h1>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : duties.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-500 text-lg font-medium">No duties assigned yet. Please check back later.</p>
          </div>
        ) : (
          <div className="p-8 space-y-6">
            {duties.map((duty) => (
              <div key={duty.id} className="space-y-4">
                {/* Hall */}
                <div className="flex">
                  <div className="bg-blue-50 text-blue-700 px-6 py-3 rounded-2xl flex items-center gap-3 font-bold border border-blue-100 shadow-sm">
                    <MapPin className="w-5 h-5" />
                    <span className="text-sm uppercase tracking-wider">Hall:</span>
                    <span className="text-lg">{duty.hall?.name || 'TBA'}</span>
                  </div>
                </div>

                {/* Exam */}
                <div className="flex">
                  <div className="bg-orange-50 text-orange-700 px-6 py-3 rounded-2xl flex items-center gap-3 font-bold border border-orange-100 shadow-sm">
                    <BookOpen className="w-5 h-5" />
                    <span className="text-sm uppercase tracking-wider">Exam:</span>
                    <span className="text-lg">{duty.exam?.subject || 'TBA'}</span>
                  </div>
                </div>

                {/* Time */}
                <div className="flex">
                  <div className="bg-indigo-50 text-indigo-700 px-6 py-3 rounded-2xl flex items-center gap-3 font-bold border border-indigo-100 shadow-sm">
                    <Clock className="w-5 h-5" />
                    <span className="text-sm uppercase tracking-wider">Time:</span>
                    <span className="text-lg">
                      {formatTime(duty.exam?.startTime)} - 
                      {formatTime(duty.exam?.endTime)}
                    </span>
                  </div>
                </div>

                {/* Personal Info */}
                <div className="bg-orange-50/30 border border-orange-100 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center gap-3 text-orange-800">
                    <Users className="w-6 h-6" />
                    <span className="font-bold text-lg">You are: {user?.fullName || 'Invigilator'}</span>
                  </div>
                  
                  <div className="space-y-3 pl-9">
                    <div className="flex items-center gap-3 text-emerald-700 font-bold">
                      <Users className="w-5 h-5" />
                      <span>Co-Invigilator: Prof. Naik (ISE)</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-500 font-bold">
                      <ShieldCheck className="w-5 h-5" />
                      <span>Substitute: Dr. Joshi (ECE)</span>
                    </div>
                  </div>
                </div>

                {/* Break Time */}
                <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-2xl space-y-2">
                  <div className="flex items-center gap-3 text-blue-700 font-bold">
                    <Clock className="w-6 h-6" />
                    <span className="text-lg font-black">Your Break Time: 10:30 AM - 11:00 AM</span>
                  </div>
                  <p className="text-blue-600/70 font-bold pl-9">Substitute Covers During Break</p>
                </div>

                {/* Footer Badges */}
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-center gap-3">
                    <Users className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Co-Invigilator</p>
                      <p className="font-bold text-slate-700">Prof. Naik (ISE)</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-slate-400" />
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Substitute</p>
                      <p className="font-bold text-slate-700">Dr. Joshi (ECE)</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
