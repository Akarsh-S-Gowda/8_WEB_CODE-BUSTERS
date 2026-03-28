import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { PlusCircle, Calendar, Clock, BarChart3, Settings2, Users, Trash2, Upload, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ExamCreationModule() {
  const [exams, setExams] = useState<any[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    subject: '',
    subjectCode: '',
    date: '',
    startTime: '',
    endTime: '',
    duration: 180,
    semester: 1,
    departments: ''
  });

  const fetchExams = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/exams`);
      setExams(data);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load exams");
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('csv', file);
      try {
        const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/exams/bulk-upload`, formData);
        toast.success(data.message);
        fetchExams();
      } catch (error) {
        toast.error("Failed to upload exams");
      }
    }
  };

  const handleExportCsv = () => {
    if (exams.length === 0) return toast.error("No exams to export");
    const headers = ["Subject", "Subject Code", "Date", "Start Time", "End Time", "Duration", "Semester", "Departments"];
    const csvContent = [
      headers.join(","),
      ...exams.map(e => [
        `"${e.subject}"`,
        `"${e.subjectCode}"`,
        `"${new Date(e.date).toLocaleDateString()}"`,
        `"${new Date(e.startTime).toISOString()}"`,
        `"${new Date(e.endTime).toISOString()}"`,
        e.duration,
        e.semester,
        `"${e.departments.join(', ')}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'exams_export.csv';
    a.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        departments: formData.departments.split(',').map(d => d.trim()),
      };
      await axios.post(`${import.meta.env.VITE_API_URL}/api/exams/create`, payload);
      toast.success("Exam Created Successfully");
      setIsCreating(false);
      fetchExams();
    } catch (error) {
      toast.error("Failed to create exam");
    }
  };

  const triggerAllocation = async (examId: string) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/allocations/trigger/${examId}`);
      toast.success("Triggered Background Allocation Job");
      fetchExams();
    } catch (error) {
      toast.error("Failed to trigger allocation");
    }
  };

  const deleteExam = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this exam? This will also remove all associated seat allocations.")) return;
    
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/exams/${id}`);
      toast.success("Exam Deleted Successfully");
      fetchExams();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete exam");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Exams</h1>
          <p className="text-sm text-slate-500">Scheduled examinations and allocation triggers.</p>
        </div>
        {!isCreating && (
          <div className="flex space-x-3">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition shadow-sm"
              title="Upload CSV: subject, subject_code, date, start_time, end_time, duration, semester, departments"
            >
              <Upload className="w-4 h-4" />
              <span>Import CSV</span>
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleCsvUpload} />
            <button 
              onClick={handleExportCsv}
              className="flex items-center space-x-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
            <button 
              onClick={() => setIsCreating(true)}
              className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl transition-all shadow-md shadow-primary-500/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Exam</span>
            </button>
          </div>
        )}
      </div>

      {isCreating ? (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-all">
          <h2 className="text-lg font-semibold mb-6 flex items-center">
            <Settings2 className="mr-2 h-5 w-5 text-slate-400" />
            Configure New Exam
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
               <label className="text-sm font-medium text-slate-700">Subject Name</label>
               <input required type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition" onChange={(e) => setFormData({...formData, subject: e.target.value})} />
            </div>
            <div className="space-y-2">
               <label className="text-sm font-medium text-slate-700">Subject Code</label>
               <input required type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition" onChange={(e) => setFormData({...formData, subjectCode: e.target.value})} />
            </div>
            <div className="space-y-2">
               <label className="text-sm font-medium text-slate-700">Date</label>
               <input required type="date" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition" onChange={(e) => setFormData({...formData, date: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Start Time (ISO)</label>
                <input required type="datetime-local" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" onChange={(e) => setFormData({...formData, startTime: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">End Time (ISO)</label>
                <input required type="datetime-local" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" onChange={(e) => setFormData({...formData, endTime: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
               <label className="text-sm font-medium text-slate-700">Semester target</label>
               <input required type="number" min="1" max="8" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" onChange={(e) => setFormData({...formData, semester: parseInt(e.target.value)})} />
            </div>
            <div className="space-y-2">
               <label className="text-sm font-medium text-slate-700">Departments (comma separated)</label>
               <input required type="text" placeholder="CSE, ISE, ECE" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500" onChange={(e) => setFormData({...formData, departments: e.target.value})} />
            </div>
            <div className="col-span-full flex justify-end space-x-3 mt-4">
               <button type="button" onClick={() => setIsCreating(false)} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition">Cancel</button>
               <button type="submit" className="px-5 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 shadow-sm transition">Create Schedule</button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="grid gap-4 mt-8">
        {exams.length === 0 && !isCreating ? (
          <div className="text-center py-16 bg-white border border-slate-200 border-dashed rounded-2xl">
            <Calendar className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-4 text-sm font-semibold text-slate-900">No exams</h3>
            <p className="mt-1 text-sm text-slate-500">Get started by creating a new exam schedule.</p>
          </div>
        ) : (
          exams.map((exam) => (
            <div key={exam.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between group hover:border-primary-200 transition-colors">
              <div className="flex items-center space-x-6">
                <div className="bg-primary-50 p-4 rounded-xl text-primary-600 text-center min-w-[80px]">
                  <div className="text-2xl font-bold">{new Date(exam.date).getDate()}</div>
                  <div className="text-xs font-semibold uppercase">{new Date(exam.date).toLocaleString('default', { month: 'short' })}</div>
                </div>
                <div>
                  <div className="flex items-center space-x-3">
                    <h3 className="text-lg font-bold text-slate-900">{exam.subject}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">{exam.subjectCode}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${exam.status === 'ALLOCATED' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {exam.status}
                    </span>
                  </div>
                  <div className="flex items-center mt-2 text-sm text-slate-500 space-x-4">
                    <span className="flex items-center"><Clock className="w-4 h-4 mr-1.5" /> {new Date(exam.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    <span className="flex items-center"><Users className="w-4 h-4 mr-1.5" /> Sem {exam.semester} ({exam.departments.join(', ')})</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {exam.status !== 'ALLOCATED' ? (
                  <button onClick={() => triggerAllocation(exam.id)} className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-medium shadow-sm transition">
                    Run Allocation
                  </button>
                ) : (
                  <Link to={`/admin/seating/${exam.id}`} className="px-4 py-2 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg text-sm font-medium transition flex items-center">
                    <BarChart3 className="w-4 h-4 mr-2" /> View Seating
                  </Link>
                )}
                <button 
                  onClick={() => deleteExam(exam.id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete Exam"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
