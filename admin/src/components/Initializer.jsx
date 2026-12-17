import { useEffect, useRef } from 'react';
import { PLUGIN_ID } from '../pluginId';

const Initializer = ({ setPlugin }) => {
  const ref = useRef(false);
  useEffect(() => {
    if (!ref.current) {
      setPlugin(PLUGIN_ID);
      ref.current = true;
    }
  }, [setPlugin]);
  return null;
};

export { Initializer };