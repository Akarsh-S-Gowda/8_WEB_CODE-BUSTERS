import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { UploadCloud, FileSpreadsheet, CheckCircle2, Download } from 'lucide-react';
import Papa from 'papaparse';

export default function StudentUploadModule() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [students, setStudents] = useState<any[]>([]);

  // Fetch students for export
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/students`); // We need to check if this route exists
        setStudents(data);
      } catch (e) {
        console.error("Failed to load students for export");
      }
    };
    fetchStudents();
  }, []);

  const handleExportCsv = () => {
    if (students.length === 0) return toast.error("No students to export");
    const headers = ["USN", "Semester", "Section", "Department", "Email"];
    const csvContent = [
      headers.join(","),
      ...students.map(s => [
        `"${s.usn}"`,
        s.semester,
        `"${s.section}"`,
        `"${s.department}"`,
        `"${s.user?.email}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students_export.csv';
    a.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      
      Papa.parse(selected, {
        header: true,
        preview: 5,
        complete: function(results: any) {
          setPreview(results.data);
        }
      });
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('csv', file);

    try {
      const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/students/bulk-upload`, formData);
      toast.success(data.message);
      setFile(null);
      setPreview([]);
    } catch (error) {
      toast.error("Failed to upload students");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Import Students</h1>
          <p className="text-sm text-slate-500">Bulk upload student records using a standard CSV file.</p>
        </div>
        <button 
          onClick={handleExportCsv}
          className="flex items-center space-x-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition shadow-sm"
        >
          <Download className="w-4 h-4" />
          <span>Export Current</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 flex flex-col items-center justify-center min-h-[400px]">
        {!file ? (
          <div className="text-center w-full max-w-lg">
            <div className="mx-auto h-24 w-24 bg-primary-50 text-primary-500 rounded-full flex items-center justify-center mb-6 border-4 border-primary-100 shadow-sm">
               <UploadCloud className="h-10 w-10 relative z-10" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Drag and drop your CSV</h3>
            <p className="text-sm text-slate-500 mb-8 max-w-sm mx-auto">
              Ensure your file has headers: <code className="bg-slate-100 px-1 py-0.5 rounded text-primary-600 font-mono">usn, semester, section, department, userId</code>
            </p>
            
            <label className="cursor-pointer relative overflow-hidden group">
              <span className="block w-full px-6 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 transition shadow-[0_4px_14px_0_rgba(0,0,0,0.1)] hover:shadow-lg hover:-translate-y-0.5 relative z-10">
                Browse Files
              </span>
              <input type="file" className="hidden" accept=".csv" onChange={handleFileChange} />
            </label>
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center space-x-2 text-xs text-slate-400">
               <FileSpreadsheet className="w-4 h-4" />
               <span>Supported formats: .csv</span>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-4xl text-left">
             <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6">
                <div className="flex items-center space-x-4">
                   <div className="h-12 w-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center shadow-sm">
                      <FileSpreadsheet className="h-6 w-6" />
                   </div>
                   <div>
                      <h4 className="font-bold text-slate-900">{file.name}</h4>
                      <p className="text-xs text-slate-500 font-medium">{(file.size / 1024).toFixed(2)} KB</p>
                   </div>
                </div>
                <button onClick={() => setFile(null)} className="text-sm font-medium text-slate-400 hover:text-slate-600">Remove</button>
             </div>
             
             <h4 className="text-sm font-bold text-slate-700 uppercase tracking-widest mb-4">Preview Configuration (First 5 Rows)</h4>
             <div className="overflow-x-auto bg-white border border-slate-200 rounded-xl shadow-sm">
               <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 font-semibold uppercase">
                     <tr>
                       {preview.length > 0 && Object.keys(preview[0]).map(key => (
                         <th key={key} className="px-6 py-4">{key}</th>
                       ))}
                     </tr>
                  </thead>
                  <tbody>
                     {preview.map((row, i) => (
                       <tr key={i} className="border-b last:border-0 border-slate-100 hover:bg-slate-50/50">
                         {Object.values(row).map((val: any, j) => (
                           <td key={j} className="px-6 py-4 font-medium text-slate-700">{val}</td>
                         ))}
                       </tr>
                     ))}
                  </tbody>
               </table>
             </div>
             
             <div className="mt-8 flex justify-end">
                <button 
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="flex items-center space-x-2 px-8 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 shadow-[0_4px_14px_0_rgba(0,0,0,0.2)] hover:-translate-y-0.5 transition-all disabled:opacity-50"
                >
                   {isUploading ? <span className="flex items-center"><div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" /> Uploading...</span> : <><CheckCircle2 className="w-5 h-5 mr-2" /> Confirm & Import</>}
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
