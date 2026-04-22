import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { dummyLeads } from '../data/constants';
import {
  isSupabaseConfigured,
  fetchLeads,
  insertLead as insertLeadDB,
  updateLeadInDB,
  deleteLeadFromDB,
  bulkInsertLeads,
  fetchActivities,
  insertActivity as insertActivityDB,
} from '../services/supabase';

const LeadContext = createContext(null);

const STORAGE_KEY = 'leadflow_leads';
const ACTIVITIES_KEY = 'leadflow_activities';

function loadFromStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
  } catch (e) { /* ignore */ }
  return fallback;
}

export function LeadProvider({ children }) {
  const [leads, setLeads] = useState([]);
  const [activities, setActivities] = useState([]);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const useSupabase = useRef(isSupabaseConfigured());

  // Initial data load
  useEffect(() => {
    async function init() {
      if (useSupabase.current) {
        // Load from Supabase
        const [dbLeads, dbActivities] = await Promise.all([
          fetchLeads(),
          fetchActivities(),
        ]);
        setLeads(dbLeads || []);
        setActivities(dbActivities || []);
      } else {
        // Load from localStorage
        setLeads(loadFromStorage(STORAGE_KEY, dummyLeads));
        setActivities(loadFromStorage(ACTIVITIES_KEY, []));
      }
      setLoading(false);
    }
    init();
  }, []);

  // Persist to localStorage (only when NOT using Supabase)
  useEffect(() => {
    if (!useSupabase.current && !loading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
    }
  }, [leads, loading]);

  useEffect(() => {
    if (!useSupabase.current && !loading) {
      localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
    }
  }, [activities, loading]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const addActivity = useCallback(async (leadId, type, content) => {
    const activity = {
      id: crypto.randomUUID(),
      lead_id: leadId,
      type,
      content,
      created_at: new Date().toISOString(),
    };

    // Optimistic update
    setActivities(prev => [activity, ...prev]);

    // Persist to Supabase
    if (useSupabase.current) {
      const { id, ...withoutId } = activity;
      insertActivityDB(withoutId); // fire and forget
    }
  }, []);

  const addLead = useCallback(async (leadData) => {
    const newLead = {
      ...leadData,
      id: crypto.randomUUID(),
      stage: leadData.stage || 'New',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Optimistic update
    setLeads(prev => [newLead, ...prev]);
    addActivity(newLead.id, 'created', `Lead "${newLead.name}" was added`);
    showToast(`Lead "${newLead.name}" added successfully`);

    // Persist to Supabase
    if (useSupabase.current) {
      const { id, ...withoutId } = newLead;
      const dbLead = await insertLeadDB(withoutId);
      if (dbLead) {
        // Replace optimistic ID with real DB id
        setLeads(prev => prev.map(l => l.id === newLead.id ? dbLead : l));
      }
    }

    return newLead;
  }, [addActivity, showToast]);

  const updateLead = useCallback((id, updates) => {
    setLeads(prev => {
      const existing = prev.find(l => l.id === id);
      if (existing && updates.stage && updates.stage !== existing.stage) {
        addActivity(id, 'status_change', `Stage changed from "${existing.stage}" to "${updates.stage}"`);
      }
      return prev.map(l =>
        l.id === id ? { ...l, ...updates, updated_at: new Date().toISOString() } : l
      );
    });

    // Persist to Supabase
    if (useSupabase.current) {
      updateLeadInDB(id, { ...updates, updated_at: new Date().toISOString() });
    }
  }, [addActivity]);

  const deleteLead = useCallback((id) => {
    const lead = leads.find(l => l.id === id);
    setLeads(prev => prev.filter(l => l.id !== id));
    if (lead) showToast(`Lead "${lead.name}" deleted`);

    // Persist to Supabase
    if (useSupabase.current) {
      deleteLeadFromDB(id);
    }
  }, [leads, showToast]);

  const updateStage = useCallback((id, newStage) => {
    const lead = leads.find(l => l.id === id);
    if (lead && lead.stage !== newStage) {
      updateLead(id, { stage: newStage });
      showToast(`"${lead.name}" moved to ${newStage}`);
    }
  }, [leads, updateLead, showToast]);

  const importLeads = useCallback(async (newLeads) => {
    const processed = newLeads.map(l => ({
      ...l,
      id: crypto.randomUUID(),
      stage: l.stage || 'New',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    // Optimistic update
    setLeads(prev => [...processed, ...prev]);
    showToast(`${processed.length} leads imported successfully`);

    // Persist to Supabase
    if (useSupabase.current) {
      const withoutIds = processed.map(({ id, ...rest }) => rest);
      const dbLeads = await bulkInsertLeads(withoutIds);
      if (dbLeads) {
        // Replace optimistic data with real DB data
        const optimisticIds = new Set(processed.map(p => p.id));
        setLeads(prev => [
          ...dbLeads,
          ...prev.filter(l => !optimisticIds.has(l.id)),
        ]);
      }
    }

    return processed.length;
  }, [showToast]);

  const getLeadActivities = useCallback((leadId) => {
    return activities.filter(a => a.lead_id === leadId);
  }, [activities]);

  // Analytics
  const analytics = {
    total: leads.length,
    byStage: {
      New: leads.filter(l => l.stage === 'New').length,
      Contacted: leads.filter(l => l.stage === 'Contacted').length,
      Qualified: leads.filter(l => l.stage === 'Qualified').length,
      Closed: leads.filter(l => l.stage === 'Closed').length,
    },
    bySource: leads.reduce((acc, l) => {
      acc[l.source] = (acc[l.source] || 0) + 1;
      return acc;
    }, {}),
    conversionRate: leads.length > 0
      ? ((leads.filter(l => l.stage === 'Closed').length / leads.length) * 100).toFixed(1)
      : 0,
    conversionCount: leads.filter(l => l.stage === 'Closed').length,
  };

  const resetToDemo = useCallback(async () => {
    if (useSupabase.current) {
      showToast('Reset not available in Supabase mode', 'error');
      return;
    }
    setLeads(dummyLeads);
    setActivities([]);
    showToast('Reset to demo data');
  }, [showToast]);

  return (
    <LeadContext.Provider value={{
      leads,
      activities,
      analytics,
      toast,
      loading,
      isSupabase: useSupabase.current,
      addLead,
      updateLead,
      deleteLead,
      updateStage,
      importLeads,
      getLeadActivities,
      addActivity,
      showToast,
      resetToDemo,
    }}>
      {children}
    </LeadContext.Provider>
  );
}

export function useLeads() {
  const ctx = useContext(LeadContext);
  if (!ctx) throw new Error('useLeads must be used within LeadProvider');
  return ctx;
}
