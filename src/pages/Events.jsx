import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      try {
        const snapshot = await getDocs(collection(db, 'events'));
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setEvents(data);
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, []);

  if (loading) return <div className="text-center py-32 text-brand-purple font-bold text-xl">Loading events...</div>;

  return (
    <div className="bg-canvas min-h-screen">
      <section className="bg-brand-purple py-16 text-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="relative z-10 max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">Upcoming Events</h1>
          <p className="text-lg text-white/80 mb-8">Stay updated with all our provincial programs.</p>
          
          <Link 
            to="/track-registration" 
            className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-md border border-white/30 text-white px-8 py-3 rounded-xl font-bold hover:bg-white/20 transition-all shadow-lg hover:-translate-y-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"></path></svg>
            Track My Registration Status
          </Link>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          {events.length === 0 ? (
            <div className="text-center bg-white p-12 rounded-2xl shadow-sm max-w-2xl mx-auto">
              <p className="text-gray-500 text-lg">No events scheduled at the moment. Check back soon!</p>
            </div>
          ) : (
            /* CHANGED TO FLEX WRAP */
            <div className="flex flex-wrap justify-center gap-8">
              {events.map((event) => (
                /* FIXED WIDTH ON DESKTOP */
                <div key={event.id} className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100 flex flex-col group w-full md:w-[400px]">
                  
                  {/* INCREASED HEIGHT FOR FLYER */}
                  <div className="h-[450px] w-full relative overflow-hidden bg-gray-50 flex items-center justify-center p-4">
                    <img 
                      src={event.flyerUrl || 'https://via.placeholder.com/400x600?text=No+Flyer'} 
                      alt={event.title} 
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" 
                    />
                  </div>
                  
                  <div className="p-6 md:p-8 flex flex-col flex-grow bg-white border-t border-gray-100">
                    <div className="text-sm text-brand-orange font-bold mb-3 flex items-center gap-2">
                      <span className="bg-orange-50 px-3 py-1 rounded-lg">📅 {event.displayDate || event.date}</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-brand-purple mb-3">{event.title}</h3>
                    <p className="text-gray-500 text-sm mb-4 flex items-start gap-2">
                      <span className="text-brand-orange mt-0.5">📍</span> {event.location}
                    </p>
                    <p className="text-gray-600 mb-8 flex-grow line-clamp-3 leading-relaxed">{event.description}</p>
                    
                    <Link to={`/events/${event.slug}`} className="w-full text-center bg-brand-purple text-white py-4 rounded-xl font-bold hover:bg-brand-purple/90 transition shadow-md">
                      {event.isRegistrationOpen ? 'Register Now' : 'View Details'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}