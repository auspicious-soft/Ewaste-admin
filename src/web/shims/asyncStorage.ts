/** AsyncStorage API on top of window.localStorage. */
const storage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    window.localStorage.setItem(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    window.localStorage.removeItem(key);
  },
  clear: async (): Promise<void> => {
    window.localStorage.clear();
  },
  getAllKeys: async (): Promise<string[]> => Object.keys(window.localStorage),
  multiRemove: async (keys: string[]): Promise<void> => {
    keys.forEach(key => window.localStorage.removeItem(key));
  },
};

export default storage;
