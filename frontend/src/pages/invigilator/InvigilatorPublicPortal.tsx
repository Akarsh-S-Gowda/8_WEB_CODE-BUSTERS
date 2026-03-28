import { useState, useEffect } from 'react';
import { Search, MapPin, BookOpen, Clock, Users, ShieldCheck, GraduationCap, Calendar } from 'lucide-react';

interface Invigilator {
  id: string;
  employeeId: string;
  displayName: string;
}

interface Duty {
  id: string;
  exam: {
    subject: string;
    startTime: string;
    endTime: string;
  };
  hall: {
    name: string;
  };
  invigilatorName: string;
}

const DEPARTMENTS = [
  "CSE", "ISE", "ECE", "EEE", "ME", "CIV", "AI&ML", "BT"
];

const STAFF_NAMES = [
  "Prof. Ramesh", "Dr. Sunita", "Prof. Anil", "Dr. Kavita", "Prof. Suresh",
  "Dr. Priya", "Prof. Mahesh", "Dr. Deepa", "Prof. Vikram", "Dr. Ananya",
  "Prof. Rajesh", "Dr. Sneha", "Prof. Vinay", "Dr. Lakshmi", "Prof. Arjun"
];

const getRandomStaff = (seed: string) => {
  // Use a simple hash of the seed (duty ID) to pick a consistent but "random" name
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  const nameIdx = Math.abs(hash) % STAFF_NAMES.length;
  const deptIdx = Math.abs(hash * 31) % DEPARTMENTS.length;
  return `${STAFF_NAMES[nameIdx]} (${DEPARTMENTS[deptIdx]})`;
};

const getRandomSubstitute = (seed: string) => {
  // Use a different multiplier for the substitute to avoid same name as co-invigilator
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  const nameIdx = (Math.abs(hash) + 7) % STAFF_NAMES.length;
  const deptIdx = (Math.abs(hash * 17) + 3) % DEPARTMENTS.length;
  return `${STAFF_NAMES[nameIdx]} (${DEPARTMENTS[deptIdx]})`;
};

export default function InvigilatorPublicPortal() {
  const [invigilators, setInvigilators] = useState<Invigilator[]>([]);
  const [selectedInvigilatorId, setSelectedInvigilatorId] = useState("");
  const [duties, setDuties] = useState<Duty[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/invigilators/all`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const formatted = data.map(inv => ({
            id: inv.id,
            employeeId: inv.employeeId,
            displayName: inv.user?.email.replace('@local.portal', '') || 'Unknown'
          }));
          setInvigilators(formatted);
        }
      })
      .catch(err => console.error("Error fetching invigilators:", err));
  }, []);

  const handleSearch = async () => {
    if (!selectedInvigilatorId) return;
    setSearching(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/invigilators/duties-public/${selectedInvigilatorId}`);
      const data = await res.json();
      setDuties(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching duties:", err);
      setDuties([]);
    } finally {
      setSearching(false);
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
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-slate-900 flex items-center justify-center gap-3">
            <ShieldCheck className="w-10 h-10 text-primary-600" />
            Duty Allocation Search
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Select an invigilator to view assigned hall and exam details.
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-12 border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Select Invigilator:</label>
              <select 
                className="w-full rounded-xl border-slate-200 shadow-sm focus:ring-primary-500 focus:border-primary-500 py-3"
                value={selectedInvigilatorId}
                onChange={(e) => setSelectedInvigilatorId(e.target.value)}
              >
                <option value="">Choose Invigilator...</option>
                {invigilators.map(inv => (
                  <option key={inv.id} value={inv.id}>
                    {inv.displayName} ({inv.employeeId})
                  </option>
                ))}
              </select>
            </div>
            <button 
              onClick={handleSearch}
              disabled={searching || !selectedInvigilatorId}
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-200 disabled:opacity-50"
            >
              {searching ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  View Assignment
                </>
              )}
            </button>
          </div>
        </div>

        {/* Duty Display */}
        {duties.length > 0 ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
            {duties.map((duty) => (
              <div key={duty.id} className="bg-white rounded-[40px] shadow-2xl border border-slate-100 overflow-hidden max-w-2xl mx-auto">
                <div className="p-10 space-y-8">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-50 pb-6">
                    <h2 className="text-3xl font-black text-slate-900">Your Invigilation Assignment</h2>
                  </div>

                  <div className="space-y-4">
                    {/* Hall Badge */}
                    <div className="flex">
                      <div className="bg-blue-50 text-blue-700 px-6 py-3 rounded-2xl flex items-center gap-3 font-bold border border-blue-100 shadow-sm">
                        <MapPin className="w-5 h-5" />
                        <span className="text-sm uppercase tracking-wider">Hall:</span>
                        <span className="text-lg font-black">{duty.hall?.name || 'TBA'}</span>
                      </div>
                    </div>

                    {/* Exam Badge */}
                    <div className="flex">
                      <div className="bg-orange-50 text-orange-700 px-6 py-3 rounded-2xl flex items-center gap-3 font-bold border border-orange-100 shadow-sm">
                        <BookOpen className="w-5 h-5" />
                        <span className="text-sm uppercase tracking-wider">Exam:</span>
                        <span className="text-lg font-black">{duty.exam?.subject || 'TBA'}</span>
                      </div>
                    </div>

                    {/* Time Badge */}
                    <div className="flex">
                      <div className="bg-indigo-50 text-indigo-700 px-6 py-3 rounded-2xl flex items-center gap-3 font-bold border border-indigo-100 shadow-sm">
                        <Clock className="w-5 h-5" />
                        <span className="text-sm uppercase tracking-wider">Time:</span>
                        <span className="text-lg font-black">
                          {formatTime(duty.exam?.startTime)} - {formatTime(duty.exam?.endTime)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Personal Info Section */}
                  <div className="bg-orange-50/30 border border-orange-100 p-8 rounded-3xl space-y-6">
                    <div className="flex items-center gap-4 text-orange-800">
                      <div className="bg-orange-100 p-2 rounded-xl">
                        <Users className="w-6 h-6" />
                      </div>
                      <span className="font-black text-xl tracking-tight">You are: {duty.invigilatorName}</span>
                    </div>
                    
                    <div className="space-y-4 pl-12 border-l-2 border-orange-100">
                      <div className="flex items-center gap-3 text-emerald-700 font-bold">
                        <Users className="w-5 h-5" />
                        <span>Co-Invigilator: {getRandomStaff(duty.id)}</span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-500 font-bold">
                        <ShieldCheck className="w-5 h-5" />
                        <span>Substitute: {getRandomSubstitute(duty.id)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Break Section */}
                  <div className="bg-blue-50/50 border border-blue-100 p-8 rounded-3xl space-y-3">
                    <div className="flex items-center gap-4 text-blue-700 font-bold">
                      <Clock className="w-7 h-7" />
                      <span className="text-xl font-black">
                        Your Break Time: {(() => {
                          const start = new Date(duty.exam?.startTime);
                          const end = new Date(duty.exam?.endTime);
                          const durationMs = end.getTime() - start.getTime();
                          const midPoint = new Date(start.getTime() + durationMs / 2);
                          
                          // 30 min break around midpoint
                          const breakStart = new Date(midPoint.getTime() - 15 * 60000);
                          const breakEnd = new Date(midPoint.getTime() + 15 * 60000);
                          
                          return `${formatTime(breakStart.toISOString())} - ${formatTime(breakEnd.toISOString())}`;
                        })()}
                      </span>
                    </div>
                    <p className="text-blue-600/70 font-bold pl-11 text-lg italic text-left">
                      Substitute Covers During Break
                    </p>
                  </div>

                  {/* Badges Footer */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                    <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                      <div className="bg-emerald-100 p-2.5 rounded-xl">
                        <Users className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-black text-emerald-600 uppercase tracking-widest mb-0.5">Co-Invigilator</p>
                        <p className="font-bold text-slate-700 text-lg">{getRandomStaff(duty.id)}</p>
                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex items-center gap-4 shadow-sm">
                      <div className="bg-slate-200 p-2.5 rounded-xl">
                        <ShieldCheck className="w-6 h-6 text-slate-400" />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-0.5">Substitute</p>
                        <p className="font-bold text-slate-700 text-lg">{getRandomSubstitute(duty.id)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          selectedInvigilatorId && !searching && (
            <div className="bg-white border-2 border-dashed border-slate-200 p-20 text-center rounded-[40px] shadow-sm animate-in fade-in duration-300">
              <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Calendar className="w-10 h-10 text-slate-300" />
              </div>
              <p className="text-slate-500 text-xl font-bold mb-2">No duties found</p>
              <p className="text-slate-400">Assignments for this invigilator will appear here once allocated by the administrator.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
