import React, { useState, useEffect } from 'react';
import { Upload, Download, FileText, Filter, Search, Calendar } from 'lucide-react';
import { supabase, Resource } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

const SUBJECTS = [
  'Mathématiques',
  'Physique',
  'Chimie',
  'Biologie',
  'Informatique',
  'Médecine',
  'Droit',
  'Économie',
  'Gestion',
  'Lettres',
  'Philosophie',
  'Histoire',
  'Autre',
];

const Resources: React.FC = () => {
  const { user, profile } = useAuth();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    university: profile?.university || '',
    subject: '',
    fileUrl: '',
    fileName: '',
    fileType: '',
    fileSize: 0,
  });

  useEffect(() => {
    fetchResources();
  }, [selectedSubject]);

  const fetchResources = async () => {
    setLoading(true);
    let query = supabase
      .from('resources')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false });

    if (selectedSubject) {
      query = query.eq('subject', selectedSubject);
    }

    const { data, error } = await query;

    if (!error && data) {
      setResources(data);
    }
    setLoading(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewResource({
        ...newResource,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        fileUrl: URL.createObjectURL(file),
      });
    }
  };

  const handleUploadResource = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase.from('resources').insert({
      user_id: user?.id,
      title: newResource.title,
      description: newResource.description,
      file_url: newResource.fileUrl,
      file_type: newResource.fileType,
      file_size: newResource.fileSize,
      university: newResource.university,
      subject: newResource.subject,
    });

    if (!error) {
      setNewResource({
        title: '',
        description: '',
        university: profile?.university || '',
        subject: '',
        fileUrl: '',
        fileName: '',
        fileType: '',
        fileSize: 0,
      });
      setShowUpload(false);
      fetchResources();
    }
  };

  const handleDownload = async (resourceId: string, fileUrl: string, fileName: string) => {
    await supabase
      .from('resources')
      .update({ downloads: supabase.sql`downloads + 1` })
      .eq('id', resourceId);

    window.open(fileUrl, '_blank');
    fetchResources();
  };

  const filteredResources = resources.filter(resource =>
    resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Ressources académiques
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Partagez et téléchargez des cours, documents et ressources
          </p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="bg-[#FFD700] text-[#1A2238] px-6 py-3 rounded-lg font-semibold hover:bg-[#F0C800] transition-colors flex items-center space-x-2"
        >
          <Upload className="h-5 w-5" />
          <span>Partager une ressource</span>
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une ressource..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white appearance-none"
            >
              <option value="">Toutes les matières</option>
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {showUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Partager une ressource
            </h2>
            <form onSubmit={handleUploadResource} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Titre
                </label>
                <input
                  type="text"
                  required
                  value={newResource.title}
                  onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Ex: Cours de Chimie Organique - Chapitre 3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  required
                  value={newResource.description}
                  onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                  placeholder="Décrivez brièvement le contenu de la ressource..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Matière
                </label>
                <select
                  required
                  value={newResource.subject}
                  onChange={(e) => setNewResource({ ...newResource, subject: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FFD700] focus:border-transparent dark:bg-gray-700 dark:text-white"
                >
                  <option value="">Sélectionner une matière</option>
                  {SUBJECTS.map((subject) => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Fichier
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-[#FFD700] transition-colors cursor-pointer">
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.mp3,.mp4"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                    {newResource.fileName ? (
                      <div>
                        <p className="text-gray-900 dark:text-white font-medium">
                          {newResource.fileName}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          {formatFileSize(newResource.fileSize)}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-gray-900 dark:text-white">
                          Cliquez pour sélectionner un fichier
                        </p>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          PDF, Word, PowerPoint, Audio, Vidéo
                        </p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={!newResource.fileName}
                  className="flex-1 bg-[#FFD700] text-[#1A2238] py-3 rounded-lg font-semibold hover:bg-[#F0C800] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Partager
                </button>
                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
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
        ) : filteredResources.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-600 dark:text-gray-400">
            Aucune ressource trouvée. Soyez le premier à en partager une!
          </div>
        ) : (
          filteredResources.map((resource) => (
            <div
              key={resource.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <FileText className="h-10 w-10 text-[#FFD700]" />
                <span className="px-3 py-1 bg-[#FFD700]/20 text-[#1A2238] dark:text-[#FFD700] rounded-full text-sm font-medium">
                  {resource.subject}
                </span>
              </div>

              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">
                {resource.title}
              </h3>

              <p className="text-gray-700 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                {resource.description}
              </p>

              <div className="space-y-2 mb-4 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center justify-between">
                  <span>Par {resource.profiles?.full_name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{resource.university}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(resource.created_at).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <Download className="h-4 w-4" />
                  <span>{resource.downloads} téléchargements</span>
                </div>
                <button
                  onClick={() => handleDownload(resource.id, resource.file_url, resource.title)}
                  className="bg-[#FFD700] text-[#1A2238] px-4 py-2 rounded-lg font-semibold hover:bg-[#F0C800] transition-colors text-sm"
                >
                  Télécharger
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Resources;
