import React, { useState } from 'react';
import { Moon, Sun, Menu, X, Home, FileText, Calendar, MessageCircle, User, LogOut, Users } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {
  const { isDark, toggleTheme } = useTheme();
  const { profile, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Accueil', page: 'home', icon: Home },
    { name: 'Ressources', page: 'resources', icon: FileText },
    { name: 'Événements', page: 'events', icon: Calendar },
    { name: 'Messages', page: 'messages', icon: MessageCircle },
    { name: 'Profil', page: 'profile', icon: User },
  ];

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
      <nav className="bg-[#1A2238] text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => onNavigate('home')}
                className="flex items-center space-x-2"
              >
                <Users className="h-8 w-8 text-[#FFD700]" />
                <span className="text-2xl font-bold">
                  Uni<span className="text-[#FFD700]">Connect</span>
                </span>
              </button>
            </div>

            <div className="hidden md:flex items-center space-x-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.page}
                    onClick={() => onNavigate(item.page)}
                    className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                      currentPage === item.page
                        ? 'bg-[#FFD700] text-[#1A2238]'
                        : 'hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center space-x-4">
              {profile?.is_premium && (
                <span className="px-3 py-1 bg-[#FFD700] text-[#1A2238] rounded-full text-sm font-semibold">
                  Premium
                </span>
              )}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 rounded-lg hover:bg-white/10 transition-colors flex items-center space-x-2"
              >
                <LogOut className="h-5 w-5" />
                <span>Déconnexion</span>
              </button>
            </div>

            <div className="md:hidden flex items-center">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors mr-2"
              >
                {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.page}
                    onClick={() => {
                      onNavigate(item.page);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                      currentPage === item.page
                        ? 'bg-[#FFD700] text-[#1A2238]'
                        : 'hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
              {profile?.is_premium && (
                <div className="px-3 py-2">
                  <span className="px-3 py-1 bg-[#FFD700] text-[#1A2238] rounded-full text-sm font-semibold">
                    Premium
                  </span>
                </div>
              )}
              <button
                onClick={handleSignOut}
                className="w-full px-3 py-2 rounded-lg hover:bg-white/10 transition-colors flex items-center space-x-2"
              >
                <LogOut className="h-5 w-5" />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        )}
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;
