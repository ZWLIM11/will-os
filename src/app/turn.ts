import { createContext, type RefObject } from "react";
// Only the operation ID survives routing. The owner gate discards it at lock.
export const PendingTurn = createContext<RefObject<string> | null>(null);
