import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Settings, MedalPoints } from '../types';
import api from '../services/api';
import Swal from 'sweetalert2';

const defaultPoints: MedalPoints = {
  emas: 5,
  perak: 3,
  perunggu: 1,
};

const defaultSettings: Settings = {
  logo: null,
  points: defaultPoints,
};

interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => Promise<void>;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const response = await api.get('/settings');
        setSettings({
            logo: response.data.logo || null,
            points: { ...defaultPoints, ...response.data.points }
        });
      } catch (error) {
        console.error("Failed to fetch settings from API", error);
        // Fallback to default settings on error
        setSettings(defaultSettings);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const updateSettings = async (newSettings: Partial<Settings>) => {
    const originalSettings = { ...settings };
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings); // Optimistic update

    try {
        const response = await api.post('/settings', newSettings);
        setSettings(response.data); // Update state with response from server
    } catch (error) {
        console.error("Failed to save settings to API", error);
        setSettings(originalSettings); // Revert on failure
        Swal.fire('Error', 'Gagal menyimpan pengaturan.', 'error');
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};