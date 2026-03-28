import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { PlusCircle, ShieldCheck, User, Mail, BookOpen, Clock, Briefcase, Trash2, Upload, Download } from 'lucide-react';

export default function InvigilatorModule() {
  const [isCreating, setIsCreating] = useState(false);
  const [invigilators, setInvigilators] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    employeeId: '',
    username: '',
    expertise: '',
    maxDays: 10
  });

  const fetchInvigilators = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/invigilators/all`);
      setInvigilators(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load invigilators");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvigilators();
  }, []);

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('csv', file);
      try {
        const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/invigilators/bulk-upload`, formData);
        toast.success(data.message);
        fetchInvigilators();
      } catch (error) {
        toast.error("Failed to upload invigilators");
      }
    }
  };

  const handleExportCsv = () => {
    if (invigilators.length === 0) return toast.error("No invigilators to export");
    const headers = ["Employee ID", "Username", "Expertise", "Max Days", "Current Days"];
    const csvContent = [
      headers.join(","),
      ...invigilators.map(inv => [
        `"${inv.employeeId}"`,
        `"${inv.user?.email.split('@')[0]}"`,
        `"${inv.expertise.join(', ')}"` ,
        inv.maxDays,
        inv.currentDays
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'invigilators_export.csv';
    a.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Basic client-side validation
      if (!formData.expertise.trim()) {
        return toast.error("At least one expertise subject is required");
      }

      await axios.post(`${import.meta.env.VITE_API_URL}/api/invigilators/add`, formData);
      toast.success("Invigilator Profile Saved");
      setIsCreating(false);
      // Reset form
      setFormData({
        employeeId: '',
        username: '',
        expertise: '',
        maxDays: 10
      });
      fetchInvigilators();
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to save profile");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Invigilator Staff</h1>
          <p className="text-sm text-slate-500">Add staff members to the directory for exam allocation.</p>
        </div>
        {!isCreating && (
          <div className="flex space-x-3">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition shadow-sm"
              title="Upload CSV: employee_id, username, expertise, max_days"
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
              className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl transition-all shadow-md"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Invigilator</span>
            </button>
          </div>
        )}
      </div>

      {isCreating && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Employee ID</label>
            <input 
              required 
              type="text" 
              placeholder="e.g. EMP001"
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900" 
              value={formData.employeeId}
              onChange={(e) => setFormData({...formData, employeeId: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Display Name / Username</label>
            <input 
              required 
              type="text" 
              placeholder="e.g. Dr. Sharma"
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900" 
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Expertise Subjects (comma separated)</label>
            <input 
              required 
              type="text" 
              placeholder="Math, Physics, CS" 
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900" 
              value={formData.expertise}
              onChange={(e) => setFormData({...formData, expertise: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Max Duty Days</label>
            <input 
              required 
              type="number" 
              min="1" 
              max="100" 
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900" 
              value={isNaN(formData.maxDays) ? "" : formData.maxDays} 
              onChange={(e) => {
                const val = e.target.value === "" ? NaN : parseInt(e.target.value);
                setFormData({...formData, maxDays: val});
              }} 
            />
          </div>
          <div className="col-span-full flex justify-end space-x-3 mt-4">
             <button type="button" onClick={() => setIsCreating(false)} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition">Cancel</button>
             <button type="submit" className="px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition">Save Profile</button>
          </div>
        </form>
      )}

      {/* Staff List */}
      {!isCreating && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900 mx-auto"></div>
              <p className="mt-4 text-slate-500">Loading directory...</p>
            </div>
          ) : invigilators.length === 0 ? (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center py-16 text-center text-slate-400">
               <ShieldCheck className="h-16 w-16 mb-4 text-slate-300" />
               <p className="font-semibold text-slate-600 mb-1">Invigilator directory</p>
               <p className="text-sm">Start adding staff members to assign them to examination halls.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {invigilators.map((inv) => (
                <div key={inv.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-primary-200 transition-all group overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="h-12 w-12 bg-primary-50 rounded-xl flex items-center justify-center text-primary-600">
                        <User className="h-6 w-6" />
                      </div>
                      <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${inv.availability ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {inv.availability ? 'Available' : 'On Leave'}
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-primary-600 transition-colors">
                      {inv.user?.email.split('@')[0] || 'Unknown Staff'}
                    </h3>
                    <div className="flex items-center text-sm text-slate-500 mb-4">
                      <Briefcase className="h-3.5 w-3.5 mr-1.5" />
                      ID: {inv.employeeId}
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      <div className="flex items-center text-sm">
                        <BookOpen className="h-4 h-4 mr-3 text-slate-400" />
                        <div className="flex flex-wrap gap-1">
                          {inv.expertise.map((exp: string, idx: number) => (
                            <span key={idx} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-medium">
                              {exp}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center text-sm text-slate-600">
                        <Clock className="h-4 w-4 mr-3 text-slate-400" />
                        <span>Duty Days: <span className="font-bold text-slate-900">{inv.currentDays || 0}d</span> / {inv.maxDays || 10}d</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[11px] text-slate-400">Created {new Date(inv.user?.createdAt).toLocaleDateString()}</span>
                    <button className="text-slate-400 hover:text-red-600 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
