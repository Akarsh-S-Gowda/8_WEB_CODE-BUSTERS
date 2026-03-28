import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Clock, GraduationCap } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Exam {
  id: string;
  subject: string;
  subjectCode: string;
  date: string;
  startTime: string;
  endTime: string;
  departments: string[];
}

interface Seat {
  row: number;
  column: number;
  seatNumber: string;
  student: {
    usn: string;
    department: string;
  } | null;
}

interface Hall {
  id: string;
  name: string;
  rows: number;
  columns: number;
}

const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Science & Engineering",
  "Electronics & Communication Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical & Electronics Engineering"
];

const DEP_COLORS: Record<string, string> = {
  "Computer Science & Engineering": "bg-blue-500",
  "Information Science & Engineering": "bg-green-500",
  "Electronics & Communication Engineering": "bg-orange-500",
  "Mechanical Engineering": "bg-yellow-500",
  "Civil Engineering": "bg-slate-400",
  "Electrical & Electronics Engineering": "bg-purple-500"
};

export default function StudentPublicPortal() {
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [exams, setExams] = useState<Exam[]>([]);
  const [availableDepts, setAvailableDepts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [allHallsData, setAllHallsData] = useState<{ hall: Hall; seats: Seat[] }[]>([]);
  const [selectedHallIdx, setSelectedHallIdx] = useState(0);
  const [searchTriggered, setSearchTriggered] = useState(false);

  const seatingData = allHallsData[selectedHallIdx] || null;
  const currentExam = exams.find(e => e.id === selectedSubject);

  useEffect(() => {
    // Fetch exams to populate the subject dropdown
    fetch(`${import.meta.env.VITE_API_URL}/api/exams`)
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) return;
        setExams(data);
        // Extract unique departments from all exams
        const depts = new Set<string>();
        data.forEach((exam: Exam) => {
          if (Array.isArray(exam.departments)) {
            exam.departments.forEach(dept => depts.add(dept));
          }
        });
        setAvailableDepts(Array.from(depts).sort());
      })
      .catch(err => console.error("Error fetching exams:", err));
  }, []);

  const handleSearch = async () => {
    if (!selectedDept || !selectedSubject) return;
    
    setLoading(true);
    setSearchTriggered(true);
    try {
      const exam = exams.find(e => e.id === selectedSubject);
      if (!exam) return;

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/allocations/seating-chart/${exam.id}`);
      const data = await res.json();
      
      // If data is in { seats, halls } format (from updated backend)
      if (data.seats && data.halls) {
        const hallsMap = new Map();
        
        // Ensure all halls from the exam are included
        data.halls.forEach((h: any) => {
          hallsMap.set(h.id, {
            hall: h,
            seats: []
          });
        });

        // Add seats to their respective halls
        data.seats.forEach((seat: any) => {
          if (hallsMap.has(seat.hallId)) {
            hallsMap.get(seat.hallId).seats.push(seat);
          }
        });

        const formattedHalls = Array.from(hallsMap.values());
        setAllHallsData(formattedHalls);
        setSelectedHallIdx(0);
      } 
      // Fallback for old array format
      else if (Array.isArray(data) && data.length > 0) {
        setAllHallsData(data);
        setSelectedHallIdx(0);
      } else {
        setAllHallsData([]);
        toast.error("No seating data found for this exam");
      }
    } catch (err) {
      console.error("Search error:", err);
      toast.error("Failed to fetch seating data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-slate-900 flex items-center justify-center gap-3">
            <GraduationCap className="w-10 h-10 text-primary-600" />
            Exam Seating Allocation
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Find your seat and hall details for upcoming examinations.
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-12 border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Select your Department:</label>
              <select 
                className="w-full rounded-xl border-slate-200 shadow-sm focus:ring-primary-500 focus:border-primary-500 py-3"
                value={selectedDept}
                onChange={(e) => {
                  setSelectedDept(e.target.value);
                  setSelectedSubject(""); // Reset subject when department changes
                }}
              >
                <option value="">Choose Department...</option>
                {availableDepts.length > 0 ? (
                  availableDepts.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))
                ) : (
                  <option disabled>No departments found</option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Select Subject:</label>
              <select 
                className="w-full rounded-xl border-slate-200 shadow-sm focus:ring-primary-500 focus:border-primary-500 py-3"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                disabled={!selectedDept}
              >
                <option value="">Choose Subject...</option>
                {exams
                  .filter(e => Array.isArray(e.departments) && e.departments.includes(selectedDept))
                  .map(exam => (
                    <option key={exam.id} value={exam.id}>{exam.subject} ({exam.subjectCode})</option>
                  ))
                }
              </select>
            </div>
            <button 
              onClick={handleSearch}
              disabled={loading || !selectedDept || !selectedSubject}
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-200 disabled:opacity-50"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Search
                </>
              )}
            </button>
          </div>

          {/* Department Legend */}
          <div className="mt-8 flex flex-wrap gap-4 justify-center border-t border-slate-50 pt-6">
            {Object.entries(DEP_COLORS).map(([dept, color]) => (
              <div key={dept} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${color}`}></div>
                <span className="text-xs font-medium text-slate-500">{dept.split(' ')[0]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Results / Seating Chart */}
        {searchTriggered && !loading && allHallsData.length === 0 && (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-100">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">No seating found</h3>
            <p className="text-slate-500 max-w-xs mx-auto mt-2">
              We couldn't find any seat allocations for this subject and department. 
              Please verify your selection or contact the admin.
            </p>
          </div>
        )}

        {allHallsData.length > 0 && seatingData && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div className="flex flex-col gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-red-500" />
                    {seatingData.hall.name}
                  </h2>
                  <p className="text-slate-500">Seating Chart for selected examination</p>
                </div>
                
                {/* Hall Selector for Multiple Halls */}
                {allHallsData.length > 1 && (
                  <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-200 w-fit">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">Select Hall:</span>
                    <div className="flex gap-1">
                      {allHallsData.map((h, idx) => (
                        <button
                          key={h.hall.id}
                          onClick={() => setSelectedHallIdx(idx)}
                          className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                            selectedHallIdx === idx 
                              ? 'bg-primary-600 text-white shadow-md shadow-primary-100' 
                              : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {h.hall.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary-600" />
                  <div>
                    <p className="text-xs text-slate-400 font-medium">DATE</p>
                    <p className="text-sm font-bold text-slate-700">
                      {currentExam ? new Date(currentExam.date).toLocaleDateString() : 'TBA'}
                    </p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center gap-3">
                  <Clock className="w-5 h-5 text-primary-600" />
                  <div>
                    <p className="text-xs text-slate-400 font-medium">TIME</p>
                    <p className="text-sm font-bold text-slate-700">
                      {currentExam ? `${new Date(currentExam.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(currentExam.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'TBA'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Grid Visualization */}
            <div className="bg-white p-8 rounded-3xl shadow-2xl border border-slate-100 overflow-x-auto relative">
              <div className="flex gap-6 min-w-max pb-4">
                {/* Row Labels on the left */}
                <div className="flex flex-col gap-4 pt-1">
                  {Array.from({ length: seatingData.hall.rows }).map((_, r) => (
                    <div key={r} className="h-16 flex items-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">
                        Row {r + 1}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Seating Grid */}
                <div 
                  className="grid gap-4"
                  style={{ 
                    gridTemplateColumns: `repeat(${seatingData.hall.columns}, minmax(140px, 1fr))`,
                  }}
                >
                  {Array.from({ length: seatingData.hall.rows }).map((_, r) => (
                    <React.Fragment key={r}>
                      {Array.from({ length: seatingData.hall.columns }).map((_, c) => {
                        const seat = seatingData.seats.find(s => s.row === r && s.column === c);
                        const isStudent = seat?.student;
                        const deptColor = isStudent ? DEP_COLORS[seat.student!.department] || 'bg-slate-400' : 'bg-slate-100';
                        
                        return (
                          <div 
                            key={`${r}-${c}`}
                            className={`
                              h-16 rounded-lg flex items-center justify-center p-3 transition-all duration-300
                              ${isStudent ? `${deptColor} text-white shadow-md hover:scale-105` : 'bg-slate-50 border-2 border-dashed border-slate-200 text-slate-300'}
                            `}
                          >
                            {isStudent ? (
                              <div className="text-center">
                                <p className="text-xs font-bold tracking-wider">{seat.student!.usn}</p>
                                <p className="text-[10px] opacity-80 uppercase font-medium mt-0.5">{seat.student!.department.split(' ')[0]}</p>
                              </div>
                            ) : (
                              <span className="text-[10px] font-medium uppercase tracking-widest">Empty</span>
                            )}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
