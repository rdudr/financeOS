import { useEffect, useState } from 'react';
import { financeApi } from '../services/api';
import { InsightMetric } from '../types/finance';

type InsightState = {
  metrics: InsightMetric[];
  labels: string[];
  values: number[];
  loading: boolean;
  refresh: () => Promise<void>;
};

export function useInsights(): InsightState {
  const [metrics, setMetrics] = useState<InsightMetric[]>([]);
  const [labels, setLabels] = useState<string[]>([]);
  const [values, setValues] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const data = await financeApi.getInsights();
    setMetrics(data.metrics);
    setLabels(data.trendLabels);
    setValues(data.trendValues);
  };

  useEffect(() => {
    let mounted = true;
    financeApi
      .getInsights()
      .then((data) => {
        if (mounted) {
          setMetrics(data.metrics);
          setLabels(data.trendLabels);
          setValues(data.trendValues);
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

  return { metrics, labels, values, loading, refresh: load };
}
