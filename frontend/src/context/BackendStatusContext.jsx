import { createContext, useCallback, useContext, useState } from "react";

const BackendStatusContext = createContext(null);

export function BackendStatusProvider({ children }) {
  const [isDown, setIsDown] = useState(false);

  const reportSuccess = useCallback(() => setIsDown(false), []);
  const reportFailure = useCallback(() => setIsDown(true), []);

  return (
    <BackendStatusContext.Provider value={{ isDown, reportSuccess, reportFailure }}>
      {children}
    </BackendStatusContext.Provider>
  );
}

export function useBackendStatus() {
  const ctx = useContext(BackendStatusContext);
  if (!ctx) throw new Error("useBackendStatus must be inside BackendStatusProvider");
  return ctx;
}
