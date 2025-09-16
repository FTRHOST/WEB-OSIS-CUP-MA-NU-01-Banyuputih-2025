
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Settings, MedalPoints } from '../types';
import api from '../services/api';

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
      try {
        const response = await api.get('/settings');
        setSettings({
            logo: response.data.logo || null,
            points: { ...defaultPoints, ...response.data.points }
        });
      } catch (error) {
        console.error("Failed to fetch settings from API", error);
        // Fallback to localStorage if API fails
        const storedSettings = localStorage.getItem('appSettings');
        if (storedSettings) {
             setSettings(JSON.parse(storedSettings));
        }
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const updateSettings = async (newSettings: Partial<Settings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    try {
        await api.post('/settings', newSettings);
        localStorage.setItem('appSettings', JSON.stringify(updatedSettings));
    } catch (error) {
        console.error("Failed to save settings to API", error);
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, loading }}>
      {loading ? <div>Loading Settings...</div> : children}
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
