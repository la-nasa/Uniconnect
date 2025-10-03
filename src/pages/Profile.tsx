import React, { useState, useEffect } from 'react';
import { CreditCard as Edit, Save, X, Crown, TrendingUp, FileText, Calendar as CalendarIcon, Award } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const Profile: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [stats, setStats] = useState({
    posts: 0,
    resources: 0,
    events: 0,
    upvotes: 0,
  });

  const [editData, setEditData] = useState({
    full_name: profile?.full_name || '',
    bio: profile?.bio || '',
    interests: profile?.interests?.join(', ') || '',
  });

  useEffect(() => {
    if (profile) {
      setEditData({
        full_name: profile.full_name,
        bio: profile.bio,
        interests: profile.interests.join(', '),
      });
      fetchStats();
    }
  }, [profile]);

  const fetchStats = async () => {
    if (!profile) return;

    const [postsData, resourcesData, eventsData, upvotesData] = await Promise.all([
      supabase.from('posts').select('id', { count: 'exact', head: true }).eq('user_id', profile.id),
      supabase.from('resources').select('id', { count: 'exact', head: true }).eq('user_id', profile.id),
      supabase.from('events').select('id', { count: 'exact', head: true }).eq('organizer_id', profile.id),
      supabase.from('posts').select('upvotes').eq('user_id', profile.id),
    ]);

    const totalUpvotes = upvotesData.data?.reduce((sum, post) => sum + (post.upvotes || 0), 0) || 0;

    setStats({
      posts: postsData.count || 0,
      resources: resourcesData.count || 0,
      events: eventsData.count || 0,
      upvotes: totalUpvotes,
    });
  };

  const handleSave = async () => {
    if (!profile) return;

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: editData.full_name,
        bio: editData.bio,
        interests: editData.interests.split(',').map(i => i.trim()).filter(i => i),
      })
      .eq('id', profile.id);

    if (!error) {
      await refreshProfile();
      setIsEditing(false);
    }
  };

  if (!profile) {
    return (
      <div className="text-center py-12 text-gray-600 dark:text-gray-400">
        Chargement...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-[#1A2238] via-[#2A3448] to-[#1A2238]"></div>

        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end -mt-16 sm:space-x-6">
            <div className="h-32 w-32 bg-[#FFD700] rounded-full border-4 border-white dark:border-gray-800 flex items-center justify-center text-[#1A2238] text-5xl font-bold shadow-lg">
              {profile.full_name.charAt(0)}
            </div>

            <div className="mt-4 sm:mt-0 flex-1">
              <div className="flex items-start justify-between">
                <div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.full_name}
                      onChange={(e) => setEditData({ ...editData, full_name: e.target.value })}
                      className="text-3xl font-bold text-gray-900 dark:text-white border-b-2 border-[#FFD700] focus:outline-none dark:bg-gray-800"
                    />
                  ) : (
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                      {profile.full_name}
                    </h1>
                  )}
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {profile.university}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {profile.faculty} • {profile.field_of_study} • Année {profile.year}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  {profile.is_premium && (
                    <span className="px-3 py-1 bg-[#FFD700] text-[#1A2238] rounded-full text-sm font-semibold flex items-center space-x-1">
                      <Crown className="h-4 w-4" />
                      <span>Premium</span>
                    </span>
                  )}
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Edit className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleSave}
                        className="p-2 rounded-lg bg-[#FFD700] text-[#1A2238] hover:bg-[#F0C800] transition-colors"
                      >
                        <Save className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setEditData({
                            full_name: profile.full_name,
                            bio: profile.bio,
                            interests: profile.interests.join(', '),
                          });
                        }}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <X className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Bio
                </h3>
                {isEditing ? (
                  <textarea
                    value={editData.bio}
                    onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Parlez de vous..."
                  />
                ) : (
                  <p className="text-gray-700 dark:text-gray-300">
                    {profile.bio || 'Aucune biographie'}
                  </p>
                )}
              </div>

              <div className="mt-4">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Centres d'intérêt académiques
                </h3>
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.interests}
                    onChange={(e) => setEditData({ ...editData, interests: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                    placeholder="Ex: Intelligence Artificielle, Médecine, Recherche"
                  />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.length > 0 ? (
                      profile.interests.map((interest, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-[#FFD700]/20 text-[#1A2238] dark:text-[#FFD700] rounded-full text-sm font-medium"
                        >
                          {interest}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-600 dark:text-gray-400">
                        Aucun centre d'intérêt
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 text-center">
          <div className="flex justify-center mb-2">
            <TrendingUp className="h-8 w-8 text-[#FFD700]" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.posts}
          </p>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Discussions
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 text-center">
          <div className="flex justify-center mb-2">
            <FileText className="h-8 w-8 text-[#FFD700]" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.resources}
          </p>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Ressources
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 text-center">
          <div className="flex justify-center mb-2">
            <CalendarIcon className="h-8 w-8 text-[#FFD700]" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.events}
          </p>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Événements
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 text-center">
          <div className="flex justify-center mb-2">
            <Award className="h-8 w-8 text-[#FFD700]" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.upvotes}
          </p>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Upvotes reçus
          </p>
        </div>
      </div>

      {!profile.is_premium && (
        <div className="bg-gradient-to-r from-[#1A2238] to-[#2A3448] rounded-xl shadow-sm p-8 text-white">
          <div className="flex items-center space-x-4 mb-4">
            <Crown className="h-12 w-12 text-[#FFD700]" />
            <div>
              <h2 className="text-2xl font-bold">
                Passez à Premium
              </h2>
              <p className="text-gray-300">
                Seulement 1$/mois pour des fonctionnalités exclusives
              </p>
            </div>
          </div>

          <ul className="space-y-2 mb-6">
            <li className="flex items-center space-x-2">
              <span className="text-[#FFD700]">✓</span>
              <span>Accès illimité aux ressources</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-[#FFD700]">✓</span>
              <span>Messagerie illimitée</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-[#FFD700]">✓</span>
              <span>Priorisation de vos publications</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-[#FFD700]">✓</span>
              <span>Badge Premium visible</span>
            </li>
          </ul>

          <button className="w-full bg-[#FFD700] text-[#1A2238] py-3 rounded-lg font-semibold hover:bg-[#F0C800] transition-colors">
            Devenir Premium
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Informations du compte
        </h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Matricule</span>
            <span className="text-gray-900 dark:text-white font-medium">
              {profile.student_id || 'Non renseigné'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Membre depuis</span>
            <span className="text-gray-900 dark:text-white font-medium">
              {new Date(profile.created_at).toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
