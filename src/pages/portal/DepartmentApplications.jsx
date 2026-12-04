import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../hooks/useAuth';

export default function DepartmentApplications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(''); // NEW: To show errors on screen

  const isPresidency = user?.role === 'presidency';
  const myDepartment = user?.departmentId || 'Not Set'; 

  useEffect(() => {
    async function fetchApplications() {
      try {
        let q;
        
        // If Presidency, fetch EVERYTHING. If HOD, fetch only their department.
        if (isPresidency) {
          q = query(collection(db, 'departmentApplications'));
        } else {
          q = query(collection(db, 'departmentApplications'), where('departmentName', '==', myDepartment));
        }
        
        const snap = await getDocs(q);
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setApplications(data);
      } catch (error) {
        console.error("Firebase Error:", error);
        setErrorMsg(`Database Error: ${error.message}. If this says "requires an index", please check the browser console.`);
      } finally {
        setLoading(false);
      }
    }
    fetchApplications();
  }, [myDepartment, isPresidency]);

  const markContacted = async (id) => {
    try {
      await updateDoc(doc(db, 'departmentApplications', id), { status: 'contacted' });
      setApplications(applications.map(a => a.id === id ? { ...a, status: 'contacted' } : a));
    } catch (error) {
      alert("Failed to update status.");
    }
  };

  const getWaLink = (app) => {
    const clean = app.phone.replace(/\D/g, '');
    const number = clean.startsWith('0') ? `234${clean.substring(1)}` : clean;
    const text = encodeURIComponent(`Hello ${app.name}, this is the HOD of the ${app.departmentName} department. I received your application to join us. We would love to have you! Let's chat about next steps.`);
    return `https://wa.me/${number}?text=${text}`;
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      
      <div className="mb-8 bg-brand-purple/5 p-6 rounded-2xl border border-brand-purple/10">
        <h1 className="text-3xl font-bold text-brand-purple mb-2">
          {isPresidency ? 'All Department Applications' : `Applications for ${myDepartment}`}
        </h1>
        <p className="text-gray-600">
          {isPresidency ? 'Viewing as Presidency: You can see all applications across all departments.' : 'Review teens who want to join your department.'}
        </p>
        
        {!isPresidency && (
          <div className="mt-4 inline-block bg-white px-4 py-2 rounded-lg border border-gray-200">
            <p className="text-xs text-gray-500 font-bold uppercase">Your Dashboard is looking for exactly:</p>
            <p className="text-sm font-mono text-brand-orange">"{myDepartment}"</p>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium">
          ⚠️ {errorMsg}
        </div>
      )}

      {loading ? <p>Loading applications...</p> : applications.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl shadow-sm text-center text-gray-500 border border-gray-100">
          <p className="text-lg mb-2">No applications found.</p>
          <p className="text-sm">If you believe applications exist, the department name might not match exactly.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {applications.map(app => (
            <div key={app.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex-grow">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-lg font-bold text-brand-purple">{app.name}</h3>
                  <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded">
                    Applied for: {app.departmentName}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{app.phone} · {app.parish}</p>
                <p className="text-sm text-gray-800 bg-gray-50 p-2 rounded border border-gray-100"><strong>Reason:</strong> {app.reason}</p>
              </div>
              
              <div className="flex flex-col items-end gap-2 w-full md:w-auto flex-shrink-0">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${app.status === 'contacted' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                  {app.status ? app.status.toUpperCase() : 'PENDING'}
                </span>
                
                <div className="flex gap-2 mt-2 w-full justify-end">
                  {app.status !== 'contacted' && (
                    <button onClick={() => markContacted(app.id)} className="text-gray-500 font-bold text-xs hover:underline px-2">
                      Mark Contacted
                    </button>
                  )}
                  <a href={getWaLink(app)} target="_blank" rel="noopener noreferrer" className="bg-[#25D366] text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-[#20BD5A] transition shadow-sm">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                    Chat
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}