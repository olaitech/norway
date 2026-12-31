import type { DraftStop, PlannerFeature } from "./types";

export type DraftState = { stops: DraftStop[]; history: DraftStop[][]; revision: number };
export const emptyDraft: DraftState = { stops: [], history: [], revision: 0 };
export type DraftAction =
  | { type: "add"; stop: DraftStop; at?: number }
  | { type: "remove"; id: string }
  | { type: "move"; id: string; direction: -1 | 1 }
  | { type: "replace"; id: string; place: PlannerFeature }
  | { type: "label"; id: string; label: string }
  | { type: "import"; stops: DraftStop[]; append: boolean }
  | { type: "reverse" | "clear" | "undo" };

export function draftReducer(state: DraftState, action: DraftAction): DraftState {
  if (action.type === "undo") return state.history.length ? { stops: state.history.at(-1)!, history: state.history.slice(0, -1), revision: state.revision + 1 } : state;
  let stops = [...state.stops];
  switch (action.type) {
    case "add":
      if (stops.length >= 8 || stops.some((stop) => stop.id === action.stop.id)) return state;
      stops.splice(Math.max(0, Math.min(action.at ?? stops.length, stops.length)), 0, action.stop); break;
    case "remove": stops = stops.filter((stop) => stop.id !== action.id); break;
    case "move": {
      const from = stops.findIndex((stop) => stop.id === action.id), to = from + action.direction;
      if (from < 0 || to < 0 || to >= stops.length) return state;
      [stops[from], stops[to]] = [stops[to], stops[from]]; break;
    }
    case "replace": stops = stops.map((stop) => stop.id === action.id ? { ...stop, place: action.place, label: action.place.name } : stop); break;
    case "label": {
      const label = action.label.trim().slice(0, 80);
      if (!label) return state;
      stops = stops.map((stop) => stop.id === action.id ? { ...stop, label } : stop); break;
    }
    case "import": {
      // Imports deduplicate by place; repeated visits remain an explicit add action.
      const imported = action.append ? [...stops] : [];
      const seen = new Set(imported.map((stop) => stop.place.id));
      for (const stop of action.stops) if (!seen.has(stop.place.id)) { imported.push(stop); seen.add(stop.place.id); }
      if (imported.length > 8) return state;
      stops = imported; break;
    }
    case "reverse": stops.reverse(); break;
    case "clear": stops = []; break;
  }
  if (JSON.stringify(stops) === JSON.stringify(state.stops)) return state;
  return { stops, history: [...state.history, state.stops].slice(-20), revision: state.revision + 1 };
}
