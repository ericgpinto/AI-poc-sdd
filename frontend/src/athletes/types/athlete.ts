export type Position =
  "GOALKEEPER" | "DEFENDER" | "WINGER" | "MIDFIELDER" | "FORWARD" | "PIVOT";

export interface Athlete {
  id: string;
  name: string;
  position: Position;
  rating: number | null;
  registeredOn: string;
}

export interface AthletePage {
  content: Athlete[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface AthleteInput {
  name: string;
  position: Position;
  rating: number | null;
}

export interface AthleteFormValues {
  name: string;
  position: Position | "";
  rating: string;
}

export interface AthleteFieldErrors {
  name?: string;
  position?: string;
  rating?: string;
}

export type AthletesPageState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "success"; page: AthletePage; isRefreshing: boolean };

export type DialogState =
  | { kind: "closed" }
  | { kind: "create" }
  | { kind: "edit"; athlete: Athlete }
  | { kind: "delete"; athlete: Athlete };

export interface AthleteActions {
  onEdit: (athlete: Athlete, trigger: HTMLElement) => void;
  onDelete: (athlete: Athlete, trigger: HTMLElement) => void;
}

export type SaveResult =
  | { outcome: "saved"; athlete: Athlete }
  | { outcome: "invalid"; fieldErrors: AthleteFieldErrors }
  | { outcome: "not-found" }
  | { outcome: "unavailable" };

export type DeleteResult =
  | { outcome: "deleted" }
  | { outcome: "not-found" }
  | { outcome: "unavailable" };

export interface DialogFeedback {
  closeDialog: (focusTarget?: HTMLElement | null) => void;
  announceSuccess: (text: string) => void;
  announceError: (text: string) => void;
  reload: () => void;
}

export interface StatusMessageState {
  id: number;
  kind: "success" | "error";
  text: string;
}
