import type { HistoryResponse } from "../types/history";
import api from "../utils/axios";

export const getHistory = async (
  from?: string,
  to?: string
): Promise<HistoryResponse> => {
  const response = await api.get<HistoryResponse>("/history", {
    params: {
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    },
  });

  return response.data;
};
