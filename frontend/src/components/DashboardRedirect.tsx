import { useUser, useAuth } from '@clerk/clerk-react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function DashboardRedirect() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const [role, setRole] = useState<string | null>(null);
  const [fetchingRole, setFetchingRole] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      if (!isSignedIn || !user) {
        setFetchingRole(false);
        return;
      }

      try {
        const token = await getToken();
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        setRole(data.role);
      } catch (err) {
        console.error("Error fetching role:", err);
        // Fallback to publicMetadata if backend fails
        setRole((user.publicMetadata.role as string) || 'STUDENT');
      } finally {
        setFetchingRole(false);
      }
    };

    if (isLoaded && isSignedIn) {
      fetchRole();
    } else if (isLoaded && !isSignedIn) {
      setFetchingRole(false);
    }
  }, [isLoaded, isSignedIn, user, getToken]);

  if (!isLoaded || fetchingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Securing your session...</p>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (role === 'INVIGILATOR') return <Navigate to="/invigilator" replace />;
 return <Navigate to="/admin" replace />;
}
