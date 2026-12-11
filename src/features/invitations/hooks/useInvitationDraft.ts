import { useEffect, useState } from "react";
import type { InvitationData } from "../types";
import { sampleData } from "../constants";

const STORAGE_KEY = "velora.invitationDraft";

// Keeps the invitation data in one place, shared by the gallery and editor,
// and saved in the browser so a refresh does not lose it.
export function useInvitationDraft() {
  const [data, setData] = useState<InvitationData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...sampleData, ...JSON.parse(raw) } : sampleData;
    } catch {
      return sampleData;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be full or blocked (large photo); the draft just won't persist.
    }
  }, [data]);

  return [data, setData] as const;
}