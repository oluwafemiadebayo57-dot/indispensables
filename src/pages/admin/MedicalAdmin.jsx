import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import AdminNav from '../../components/layout/AdminNav';

export default function MedicalAdmin() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchEvents() {
      const snap = await getDocs(collection(db, 'events'));
      setEvents(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }
    fetchEvents();
  }, []);

  useEffect(() => {
    if (!selectedEventId) return;
    
    async function fetchRegistrations() {
      setLoading(true);
      const q = query(collection(db, 'registrations'), where('eventId', '==', selectedEventId));
      const snap = await getDocs(q);
      let data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Sort so people with medical notes appear first
      data.sort((a, b) => {
        const aHasNotes = a.medicalNotes && a.medicalNotes.trim() !== '';
        const bHasNotes = b.medicalNotes && b.medicalNotes.trim() !== '';
        if (aHasNotes && !bHasNotes) return -1;
        if (!aHasNotes && bHasNotes) return 1;
        return 0;
      });
      
      setRegistrations(data);
      setLoading(false);
    }
    fetchRegistrations();
  }, [selectedEventId]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <AdminNav />
      
      <div className="max-w-7xl mx-auto px-4">
        
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-brand-purple mb-2">Medical & Health Info</h1>
            <p className="text-gray-500">Review medical conditions and allergies for registered attendees.</p>
          </div>
          
          <div className="w-full md:w-72">
            <select 
              value={selectedEventId} 
              onChange={e => setSelectedEventId(e.target.value)}
              className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-brand-purple focus:outline-none font-medium bg-white shadow-sm"
            >
              <option value="">-- Select an Event --</option>
              {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
            </select>
          </div>
        </div>

        {!selectedEventId ? (
          <div className="bg-white p-12 rounded-2xl text-center shadow-sm border border-gray-100">
            <p className="text-gray-500 text-lg">Select an event above to view medical data.</p>
          </div>
        ) : loading ? (
          <p className="text-center font-bold text-brand-purple py-10">Loading medical data...</p>
        ) : registrations.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl text-center shadow-sm border border-gray-100">
            <p className="text-gray-500 text-lg">No registrations found for this event.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {registrations.map(reg => {
              const hasMedical = reg.medicalNotes && reg.medicalNotes.trim() !== '';
              
              return (
                <div key={reg.id} className={`bg-white p-5 rounded-2xl shadow-sm border-l-4 ${hasMedical ? 'border-red-500 bg-red-50/10' : 'border-gray-300'}`}>
                  
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{reg.fullName}</h3>
                      <p className="text-sm text-gray-500">📞 {reg.phone}</p>
                      <p className="text-xs font-bold text-brand-purple mt-1">⛪ {reg.parish}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${reg.isWorker ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                      {reg.isWorker ? 'WORKER' : 'TEEN'}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-1">Medical Notes / Allergies</p>
                    {hasMedical ? (
                      <div className="bg-red-100 text-red-800 p-3 rounded-lg font-medium text-sm border border-red-200">
                        ⚠️ {reg.medicalNotes}
                      </div>
                    ) : (
                      <div className="bg-gray-50 text-gray-500 p-3 rounded-lg text-sm italic">
                        No medical conditions reported.
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-xs text-gray-500">Emergency Contact (Guardian):</p>
                    <p className="text-sm font-bold text-gray-800">{reg.guardianName || 'N/A'}</p>
                    <p className="text-sm text-brand-orange font-medium">{reg.guardianPhone || 'N/A'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}