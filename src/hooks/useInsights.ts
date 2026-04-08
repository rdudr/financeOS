import { useEffect, useState } from 'react';
import { financeApi } from '../services/api';

type InsightState = {
  data: any;
  loading: boolean;
  refresh: () => Promise<void>;
};

export function useInsights(): InsightState {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const resp = await financeApi.getInsights();
      setData(resp);
    } catch {}
  };

  useEffect(() => {
    let mounted = true;
    financeApi
      .getInsights()
      .then((resp) => {
        if (mounted) {
          setData(resp);
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  return { data, loading, refresh: load };
}
