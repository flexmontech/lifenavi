import { createContext, useContext, useState, type ReactNode } from "react";
import type { Proposal } from "@/lib/life";
type LifeState = {
  name: string;
  setName: (s: string) => void;
  interests: string[];
  setInterests: (s: string[]) => void;
  proposals: Proposal[];
  setProposals: (s: Proposal[]) => void;
  messages: { role: string; text: string }[];
  setMessages: (s: { role: string; text: string }[]) => void;
  aiEnabled: boolean;
  setAiEnabled: (v: boolean) => void;
};
const LifeContext = createContext<LifeState | null>(null);
export function LifeProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [aiEnabled, setAiEnabled] = useState(true);
  return (
    <LifeContext.Provider
      value={{
        name,
        setName,
        interests,
        setInterests,
        proposals,
        setProposals,
        messages,
        setMessages,
        aiEnabled,
        setAiEnabled,
      }}
    >
      {children}
    </LifeContext.Provider>
  );
}
export function useLife() {
  const ctx = useContext(LifeContext);
  if (!ctx) throw new Error("Life provider missing");
  return ctx;
}
