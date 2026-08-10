import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

export interface PersonalizationContextValue {
  isLoading: boolean;
  context: any | null;
  dashboard: any | null;
  refetch: () => Promise<void>;
}

const PersonalizationContext = createContext<PersonalizationContextValue>({
  isLoading: true,
  context: null,
  dashboard: null,
  refetch: async () => {},
});

export const PersonalizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [context, setContext] = useState<any | null>(null);
  const [dashboard, setDashboard] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      const [ctxRes, dashRes] = await Promise.all([
        axios.get('/api/personalization/context', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/personalization/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (ctxRes.data?.data) setContext(ctxRes.data.data);
      if (dashRes.data?.data) setDashboard(dashRes.data.data);
    } catch (err) {
      console.warn('[PersonalizationProvider] Error loading context:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <PersonalizationContext.Provider
      value={{
        isLoading,
        context,
        dashboard,
        refetch: fetchData,
      }}
    >
      {children}
    </PersonalizationContext.Provider>
  );
};

export const usePersonalizationContext = () => useContext(PersonalizationContext);
