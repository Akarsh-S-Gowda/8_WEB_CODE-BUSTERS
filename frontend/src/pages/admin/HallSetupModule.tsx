import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { PlusCircle, Building, Grid3X3, Layers, Upload, Download } from 'lucide-react';

export default function HallSetupModule() {
  const [halls, setHalls] = useState<any[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    building: '',
    floor: 1,
    rows: 10,
    columns: 6,
  });

  const fetchHalls = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/halls`);
      setHalls(data);
    } catch (e) {
      toast.error("Failed to load halls");
    }
  };

  useEffect(() => {
    fetchHalls();
  }, []);

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('csv', file);
      try {
        const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/halls/bulk-upload`, formData);
        toast.success(data.message);
        fetchHalls();
      } catch (error) {
        toast.error("Failed to upload halls");
      }
    }
  };

  const handleExportCsv = () => {
    if (halls.length === 0) return toast.error("No halls to export");
    const headers = ["Name", "Rows", "Columns", "Building", "Floor"];
    const csvContent = [
      headers.join(","),
      ...halls.map(h => [
        `"${h.name}"`,
        h.rows,
        h.columns,
        `"${h.building}"`,
        h.floor
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'halls_export.csv';
    a.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/halls/create`, formData);
      toast.success("Hall Added");
      setIsCreating(false);
      fetchHalls();
    } catch (error) {
      toast.error("Failed to add hall");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Examination Halls</h1>
          <p className="text-sm text-slate-500">Manage seating capacity and grid layouts.</p>
        </div>
        {!isCreating && (
          <div className="flex space-x-3">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition shadow-sm"
              title="Upload CSV: name, rows, columns, building, floor"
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
              <span>Add Hall</span>
            </button>
          </div>
        )}
      </div>

      {isCreating ? (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Hall Name</label>
            <input required type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900" onChange={(e) => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Building</label>
            <input required type="text" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900" onChange={(e) => setFormData({...formData, building: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Floor</label>
            <input required type="number" min="0" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900" onChange={(e) => setFormData({...formData, floor: parseInt(e.target.value)})} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Total Rows</label>
            <input required type="number" min="1" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900" onChange={(e) => setFormData({...formData, rows: parseInt(e.target.value)})} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Total Columns</label>
            <input required type="number" min="1" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900" onChange={(e) => setFormData({...formData, columns: parseInt(e.target.value)})} />
          </div>
          <div className="col-span-full flex justify-end space-x-3 mt-4 border-t pt-4">
             <button type="button" onClick={() => setIsCreating(false)} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition">Cancel</button>
             <button type="submit" className="px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition">Save Layout</button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {halls.map((hall) => (
          <div key={hall.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-all">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center">
                    <Building className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{hall.name}</h3>
                    <p className="text-xs text-slate-500">{hall.building}, Floor {hall.floor}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="flex items-center text-sm text-slate-600">
                  <Grid3X3 className="w-4 h-4 mr-2 text-primary-500" />
                  {hall.rows} × {hall.columns} Grid
                </div>
                <div className="flex items-center text-sm text-slate-600 font-medium">
                  <Layers className="w-4 h-4 mr-2 text-indigo-500" />
                  Capacity: {hall.capacity}
                </div>
              </div>
            </div>
            {/* Visual Mini Grid map representation */}
            <div className="bg-slate-50 h-24 p-4 border-t border-slate-100 flex items-center justify-center opacity-50 group-hover:opacity-100 transition-opacity">
               <div className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${Math.min(hall.columns, 10)}, minmax(0, 1fr))` }}>
                  {Array.from({length: Math.min(hall.capacity, 50)}).map((_, i) => (
                    <div key={i} className="h-2 w-2 rounded-sm bg-slate-300"></div>
                  ))}
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
