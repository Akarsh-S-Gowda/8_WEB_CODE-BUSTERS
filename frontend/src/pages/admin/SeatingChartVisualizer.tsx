import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { ArrowLeft, Download, RefreshCcw, LayoutTemplate } from 'lucide-react';
import html2pdf from 'html2pdf.js';

export default function SeatingChartVisualizer() {
  const { examId } = useParams();
  const [seats, setSeats] = useState<any[]>([]);
  const [halls, setHalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeHall, setActiveHall] = useState<string | null>(null);

  useEffect(() => {
    const fetchSeating = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/allocations/seating-chart/${examId}`);
        setSeats(data.seats || []);
        setHalls(data.halls || []);
        
        if (data.halls && data.halls.length > 0) {
          setActiveHall(data.halls[0].id);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchSeating();
  }, [examId]);

  const handleExportPDF = () => {
    const element = document.getElementById(`seating-grid-${activeHall}`);
    const hallName = halls.find(h => h.id === activeHall)?.name || "Seating_Chart";
    if (element) {
      html2pdf().set({
        margin: 10,
        filename: `${hallName}_Seating.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
      }).from(element).save();
    }
  };

  const getDepartmentColor = (dept: string) => {
    const colors = ['bg-blue-100 border-blue-300 text-blue-800', 'bg-green-100 border-green-300 text-green-800', 'bg-purple-100 border-purple-300 text-purple-800', 'bg-orange-100 border-orange-300 text-orange-800'];
    const hash = dept.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  if (loading) return <div className="h-full w-full flex items-center justify-center animate-pulse"><RefreshCcw className="animate-spin text-primary-500 w-8 h-8"/></div>;

  return (
    <div className="h-full flex flex-col pt-2 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-4">
          <Link to="/admin/exams" className="p-2 hover:bg-slate-200 rounded-full transition"><ArrowLeft className="w-5 h-5 text-slate-700" /></Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Seating Chart</h1>
        </div>
        <button onClick={handleExportPDF} className="flex items-center space-x-2 bg-slate-900 text-white px-4 py-2 hover:bg-slate-800 transition rounded-xl font-medium shadow-[0_2px_10px_0_rgba(0,0,0,0.1)]">
          <Download className="w-4 h-4" /> <span>Export PDF</span>
        </button>
      </div>

      <div className="flex space-x-2 mb-6 border-b border-slate-200 pb-2 overflow-x-auto">
        {halls.map((hall) => {
          const hasAllocation = seats.some(s => s.hallId === hall.id);
          return (
            <button 
              key={hall.id} 
              onClick={() => setActiveHall(hall.id)}
              className={`px-6 py-3 rounded-t-xl font-semibold transition flex items-center whitespace-nowrap ${activeHall === hall.id ? 'bg-primary-50 text-primary-700 border-b-2 border-primary-600' : 'text-slate-500 hover:bg-slate-100'} ${!hasAllocation ? 'opacity-60' : ''}`}
            >
              <LayoutTemplate className="w-4 h-4 mr-2" />
              {hall.name}
              {hasAllocation && <span className="ml-2 w-2 h-2 bg-green-500 rounded-full"></span>}
            </button>
          );
        })}
      </div>

      <div className="flex-1 bg-slate-200/50 rounded-2xl border border-slate-200 flex flex-col overflow-hidden relative shadow-inner">
        <div className="absolute top-4 left-4 z-10 flex flex-col space-y-2">
          {halls.find(h => h.id === activeHall)?.invigilator && (
            <div className="bg-white/90 backdrop-blur-md px-4 py-2 shadow-sm rounded-xl text-xs font-semibold text-slate-700 flex items-center space-x-2 border border-slate-200">
               <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></div>
               <span>Invigilator: {halls.find(h => h.id === activeHall)?.invigilator?.user?.email}</span>
            </div>
          )}
          <div className="bg-white/90 backdrop-blur-md px-4 py-2 shadow-sm rounded-xl text-xs font-semibold text-slate-700 flex items-center space-x-2 border border-slate-200">
             <span>Capacity: {halls.find(h => h.id === activeHall)?.capacity}</span>
             <span className="text-slate-300 mx-2">|</span>
             <span>Allocated: {seats.filter(s => s.hallId === activeHall).length}</span>
          </div>
        </div>
        <div className="absolute top-4 right-4 z-10 flex space-x-2">
          {/* Legend or other controls can go here */}
        </div>
        <TransformWrapper initialScale={1} minScale={0.5} maxScale={3}>
          <TransformComponent wrapperClass="!w-full !h-full" contentClass="!w-full !h-full flex items-center justify-center p-8">
            {halls.map((hall) => (
              hall.id === activeHall && (
                <div key={hall.id} id={`seating-grid-${hall.id}`} className="bg-white p-12 rounded-2xl shadow-xl min-w-[max-content]" style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${hall.columns}, minmax(100px, 1fr))`,
                  gap: '16px'
                }}>
                  {/* Rendering Seats Grid Layout visually */}
                  {Array.from({length: hall.rows * hall.columns}).map((_, i) => {
                    const r = Math.floor(i / hall.columns);
                    const c = i % hall.columns;
                    const seat = seats.find(s => s.hallId === hall.id && s.row === r && s.column === c);
                    
                    return (
                      <div key={i} className={`h-24 rounded-xl border-2 flex flex-col items-center justify-center p-2 relative group transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:shadow-lg ${seat && seat.student ? getDepartmentColor(seat.student.department) : 'border-slate-300 border-dashed bg-slate-50/50 text-slate-400'}`}>
                        <div className="absolute top-1 right-2 text-[10px] font-bold opacity-50">R{r+1}C{c+1}</div>
                        {seat && seat.student ? (
                          <>
                            <span className="font-bold text-lg tracking-wider">{seat.student.department}</span>
                            <span className="text-xs font-medium opacity-80 mt-1 truncate w-full text-center">{seat.student.usn}</span>
                            
                            {/* Hover Details Tooltip */}
                            <div className="absolute bottom-full mb-2 bg-slate-900 text-white text-xs rounded-lg px-3 py-2 w-48 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                               <p className="font-bold border-b border-slate-700 pb-1 mb-1">{seat.seatNumber}</p>
                               <p>USN: {seat.student.usn}</p>
                               <p>Sem: {seat.student.semester} - Sec: {seat.student.section}</p>
                            </div>
                          </>
                        ) : (
                          <span className="text-xs font-semibold">Empty</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )
            ))}
          </TransformComponent>
        </TransformWrapper>
      </div>
    </div>
  );
}
