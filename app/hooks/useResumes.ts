import { useState, useEffect, useCallback } from 'react';
import { usePuterStore } from '~/lib/puter';
import { useToast } from '~/contexts/ToastContext';

export function useResumes() {
  const { kv, auth } = usePuterStore();
  const { toast } = useToast();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(false);

  const loadResumes = useCallback(async () => {
    if (!auth.isAuthenticated) return;
    setLoading(true);
    try {
      const kvItems = (await kv.list('resume:*', true)) as KVItem[];
      const parsedResumes = kvItems?.map((item) => JSON.parse(item.value) as Resume);
      setResumes(parsedResumes || []);
    } catch (e) {
      toast("Failed to load resumes", "error");
    } finally {
      setLoading(false);
    }
  }, [kv, auth.isAuthenticated, toast]);

  const deleteResume = async (id: string) => {
    // 1. Optimistic UI update: Remove instantly from local state
    const previousResumes = [...resumes];
    setResumes(prev => prev.filter(r => r.id !== id));
    
    // 2. Perform actual background deletion
    try {
      await kv.delete(`resume:${id}`);
      toast("Resume successfully deleted", "success");
    } catch (error) {
      // 3. Rollback on failure
      setResumes(previousResumes);
      toast("Failed to delete resume. It has been restored.", "error");
    }
  };

  useEffect(() => {
    loadResumes();
  }, [loadResumes]);

  return { resumes, loading, deleteResume, refresh: loadResumes };
}
