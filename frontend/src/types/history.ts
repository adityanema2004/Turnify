import type { ServiceSummary } from "./queue";

export interface HistoryEntry {
  queueItemId: string;
  customerName: string;
  customerPhone?: string;
  completedAt: string;
  totalCost: number;
  services: ServiceSummary[];
  /** "QUEUE" or "RESOURCE" */
  bookingType?: string;
  bookingToken?: string;
  bookingDate?: string;
}

export interface HistoryResponse {
  fromDate: string;
  toDate: string;
  customerCount: number;
  totalEarnings: number;
  entries: HistoryEntry[];
}
