import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { groupApi, eventApi, pollApi, availabilityApi } from '../lib/api';
import { Group, Event, Poll, Availability } from '../lib/types';

export function useGroups() {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadGroups();
    } else {
      setGroups([]);
      setLoading(false);
    }
  }, [user]);

  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await groupApi.getAll(user!.id);
      setGroups(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to load groups:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { groups, loading, error, reload: loadGroups };
}

export function useEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadEvents();
    } else {
      setEvents([]);
      setLoading(false);
    }
  }, [user]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await eventApi.getAll(user!.id);
      setEvents(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to load events:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { events, loading, error, reload: loadEvents };
}

export function usePolls() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPolls();
  }, []);

  const loadPolls = async () => {
    try {
      setLoading(true);
      const data = await pollApi.getAll();
      setPolls(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to load polls:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { polls, loading, error, reload: loadPolls };
}

export function useGroupPolls(groupId: string) {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (groupId) {
      loadPolls();
    }
  }, [groupId]);

  const loadPolls = async () => {
    try {
      setLoading(true);
      const data = await pollApi.getByGroup(groupId);
      setPolls(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to load group polls:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { polls, loading, error, reload: loadPolls };
}

export function useEventPolls(eventId: string) {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (eventId) {
      loadPolls();
    }
  }, [eventId]);

  const loadPolls = async () => {
    try {
      setLoading(true);
      const data = await pollApi.getByEvent(eventId);
      setPolls(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to load event polls:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { polls, loading, error, reload: loadPolls };
}

export function useAvailability(eventId: string) {
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (eventId) {
      loadAvailability();
    }
  }, [eventId]);

  const loadAvailability = async () => {
    try {
      setLoading(true);
      const data = await availabilityApi.getByEvent(eventId);
      setAvailability(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to load availability:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { availability, loading, error, reload: loadAvailability };
}
