import { useState, useEffect } from 'react';
import axios from 'axios';
import { FileDown, CalendarClock, CopyCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import html2pdf from 'html2pdf.js';

export default function StudentDashboard() {
  const [exams, setExams] = useState<any[]>([]);

  useEffect(() => {
    // In a real app, use the actual signed-in user token via Clerk's useAuth() 
    // to authenticate requests to /api/students/my-exams.
    const fetchMyExams = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/students/my-exams`);
        setExams(data);
      } catch (error) {
        toast.error("Failed to load your exams");
      }
    };
    fetchMyExams();
  }, []);

  const downloadAdmitCard = (examId: string) => {
    const el = document.getElementById(`admit-card-${examId}`);
    if (el) {
      html2pdf().set({
        filename: `Admit_Card_${examId}.pdf`,
        margin: 15,
        jsPDF: { format: 'a5' }
      }).from(el).save();
    }
  };

  return (
    <div className="flex-1 p-8 bg-slate-50 overflow-y-auto w-full animate-in fade-in duration-500">
      <div className="max-w-5xl mx-auto space-y-8 lg:px-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">My Exam Schedule</h1>
          <p className="mt-2 text-sm text-slate-500">View your seat allocations and download admit cards.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exams.length === 0 ? (
            <div className="col-span-full py-16 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-white/50">
              <CalendarClock className="w-16 h-16 mx-auto text-slate-300 mb-4" />
              <h3 className="font-semibold text-slate-600">No Exams Scheduled</h3>
              <p className="text-sm text-slate-500 mt-2">You currently have no allocated exams.</p>
            </div>
          ) : (
            exams.map((exam) => (
              <div key={exam.id} className="bg-white rounded-3xl border border-slate-200 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] overflow-hidden transition-transform duration-300 hover:-translate-y-1">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white relative overflow-hidden">
                  <CopyCheck className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10" />
                  <h3 className="text-2xl font-bold z-10 relative">{exam.subject}</h3>
                  <div className="flex justify-between items-center mt-2 z-10 relative font-medium opacity-90">
                    <span>{exam.subjectCode}</span>
                    <span className="bg-white/20 px-2 py-0.5 rounded text-xs">{new Date(exam.date).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="p-6 relative">
                  {/* Invisible Admit Card HTML ready for PDF parsing */}
                  <div id={`admit-card-${exam.id}`} className="absolute top-0 left-0 w-[400px] h-[600px] z-[-1] opacity-0 text-black bg-white p-8">
                     <h1 className="text-center font-bold text-xl uppercase tracking-widest border-b-2 pb-4 mb-8 border-black">Exam Admit Card</h1>
                     <div className="space-y-4 font-bold text-lg">
                       <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">Candidate Details</p>
                       <p>Subject: {exam.subject}</p>
                       <p>Date: {new Date(exam.date).toDateString()}</p>
                       <p>Time: {new Date(exam.startTime).toLocaleTimeString()} - {new Date(exam.endTime).toLocaleTimeString()}</p>
                       <div className="mt-8 border text-center border-black p-4 rounded-xl">
                          <p className="text-xs text-gray-400 mb-2">ALLOCATED SEAT</p>
                          <h2 className="text-5xl font-black">{exam.seatNumber || 'UNASSIGNED'}</h2>
                          <p className="mt-4">{exam.hallName}</p>
                       </div>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                    <div>
                      <span className="block text-slate-400 font-medium mb-1">Time</span>
                      <span className="font-bold text-slate-800">{new Date(exam.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <div>
                      <span className="block text-slate-400 font-medium mb-1">Duration</span>
                      <span className="font-bold text-slate-800">{exam.duration} Min</span>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center justify-between mb-6">
                    <div>
                      <span className="block text-xs uppercase text-slate-500 font-bold mb-1 tracking-wider">Seat Assigned</span>
                      <span className="text-2xl font-black text-slate-900">{exam.seatNumber || 'Pending'}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-xs uppercase text-slate-500 font-bold mb-1 tracking-wider">Hall</span>
                      <span className="font-bold text-slate-800 bg-white px-3 py-1 rounded-full shadow-sm">{exam.hallName || 'TBA'}</span>
                    </div>
                  </div>

                  <button 
                    disabled={!exam.seatNumber}
                    onClick={() => downloadAdmitCard(exam.id)}
                    className="w-full flex items-center justify-center py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_14px_0_rgba(0,0,0,0.1)] hover:shadow-lg"
                  >
                    <FileDown className="w-5 h-5 mr-2" /> Download Form
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
