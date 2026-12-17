import { useCallback, useEffect, useState } from 'react';
import { useFetchClient, useNotification } from '@strapi/strapi/admin';

const useContentOpsMeta = () => {
  const { get } = useFetchClient();
  const { toggleNotification } = useNotification();
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await get('/content-ops/meta');
      setMeta(data);
      return data;
    } catch {
      toggleNotification({ type: 'danger', message: 'Failed to load ContentOps meta' });
      return null;
    } finally {
      setLoading(false);
    }
  }, [get, toggleNotification]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { meta, loading, refresh };
};

export { useContentOpsMeta };