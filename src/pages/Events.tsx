import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Plus, Clock } from 'lucide-react';
import { supabase, Event } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const Events: React.FC = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [registrations, setRegistrations] = useState<Record<string, boolean>>({});

  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    eventDate: '',
    eventTime: '',
    location: '',
    maxAttendees: '',
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('events')
      .select('*, profiles(*)')
      .gte('event_date', new Date().toISOString())
      .order('event_date', { ascending: true });

    if (!error && data) {
      setEvents(data);
      await fetchRegistrations(data.map(e => e.id));
    }
    setLoading(false);
  };

  const fetchRegistrations = async (eventIds: string[]) => {
    const { data } = await supabase
      .from('event_registrations')
      .select('event_id')
      .eq('user_id', user?.id)
      .in('event_id', eventIds);

    if (data) {
      const regs: Record<string, boolean> = {};
      data.forEach(reg => {
        regs[reg.event_id] = true;
      });
      setRegistrations(regs);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();

    const eventDateTime = `${newEvent.eventDate}T${newEvent.eventTime}:00`;

    const { error } = await supabase.from('events').insert({
      organizer_id: user?.id,
      title: newEvent.title,
      description: newEvent.description,
      event_date: eventDateTime,
      location: newEvent.location,
      max_attendees: newEvent.maxAttendees ? parseInt(newEvent.maxAttendees) : null,
    });

    if (!error) {
      setNewEvent({
        title: '',
        description: '',
        eventDate: '',
        eventTime: '',
        location: '',
        maxAttendees: '',
      });
      setShowCreate(false);
      fetchEvents();
    }
  };

  const handleRegister = async (eventId: string) => {
    if (registrations[eventId]) {
      await supabase
        .from('event_registrations')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', user?.id);
    } else {
      await supabase.from('event_registrations').insert({
        event_id: eventId,
        user_id: user?.id,
      });
    }

    await fetchEvents();
  };

  const getAttendeeCount = async (eventId: string) => {
    const { count } = await supabase
      .from('event_registrations')
      .select('*', { count: 'exact', head: true })
      .eq('event_id', eventId);

    return count || 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Événements académiques
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Masterclasses, séminaires, conférences et plus encore
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-[#FFD700] text-[#1A2238] px-6 py-3 rounded-lg font-semibold hover:bg-[#F0C800] transition-colors flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Créer un événement</span>
        </button>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Créer un événement
            </h2>
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Titre de l'événement
                </label>
                <input
                  type="text"
                  required
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Ex: Conférence sur l'Intelligence Artificielle"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  required
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Décrivez l'événement..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newEvent.eventDate}
                    onChange={(e) => setNewEvent({ ...newEvent, eventDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Heure
                  </label>
                  <input
                    type="time"
                    required
                    value={newEvent.eventTime}
                    onChange={(e) => setNewEvent({ ...newEvent, eventTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Lieu
                </label>
                <input
                  type="text"
                  required
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Ex: Amphithéâtre A, Université de Douala"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nombre maximum de participants (optionnel)
                </label>
                <input
                  type="number"
                  min="1"
                  value={newEvent.maxAttendees}
                  onChange={(e) => setNewEvent({ ...newEvent, maxAttendees: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Laissez vide pour illimité"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-[#FFD700] text-[#1A2238] py-3 rounded-lg font-semibold hover:bg-[#F0C800] transition-colors"
                >
                  Créer l'événement
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 py-3 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-gray-600 dark:text-gray-400">
            Chargement...
          </div>
        ) : events.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-600 dark:text-gray-400">
            Aucun événement à venir. Soyez le premier à en créer un!
          </div>
        ) : (
          events.map((event) => (
            <div
              key={event.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="h-48 bg-gradient-to-br from-[#1A2238] to-[#2A3448] flex items-center justify-center">
                <Calendar className="h-20 w-20 text-[#FFD700]" />
              </div>

              <div className="p-6 space-y-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white line-clamp-2">
                  {event.title}
                </h3>

                <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-3">
                  {event.description}
                </p>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="h-4 w-4" />
                    <span>
                      {new Date(event.event_date).toLocaleDateString('fr-FR', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="h-4 w-4" />
                    <span>
                      {new Date(event.event_date).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="h-4 w-4" />
                    <span className="line-clamp-1">{event.location}</span>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Users className="h-4 w-4" />
                    <span>
                      Organisé par {event.profiles?.full_name}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleRegister(event.id)}
                  className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                    registrations[event.id]
                      ? 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
                      : 'bg-[#FFD700] text-[#1A2238] hover:bg-[#F0C800]'
                  }`}
                >
                  {registrations[event.id] ? 'Inscription annulée' : 'S\'inscrire'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Events;
