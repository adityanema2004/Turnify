import api from "../utils/axios";
import type { Queue, QueueItem } from "../types/queue";

export const getOrCreateQueueByDate = async (
  businessId: string,
  queueDate?: string
): Promise<Queue> => {
  const response = await api.post<Queue>(
    `/queues/business/${businessId}`,
    null,
    { params: queueDate ? { queueDate } : undefined }
  );
  return response.data;
};

export const getTodayQueue = async (
  businessId: string
): Promise<Queue> => {
  return getOrCreateQueueByDate(businessId);
};

export const joinQueue = async (
  queueId: string,
  customerId: string,
  serviceIds: string[]
): Promise<QueueItem> => {
  const response = await api.post<QueueItem>(
    `/queues/${queueId}/join`,
    serviceIds,
    { params: { customerId } }
  );
  return response.data;
};

export const getQueueItems = async (
  queueId: string
): Promise<QueueItem[]> => {
  const response = await api.get<QueueItem[]>(
    `/queues/${queueId}/items`
  );
  return response.data;
};

export const serveNext = async (
  queueId: string,
  resourceId: string
): Promise<QueueItem | null> => {
  const response = await api.post<QueueItem | null>(
    `/queues/${queueId}/serve-next`,
    null,
    { params: { resourceId } }
  );
  return response.data;
};

export const serveSelectedCustomer = async (
  queueId: string,
  queueItemId: string,
  resourceId: string
): Promise<QueueItem> => {
  const response = await api.post<QueueItem>(
    `/queues/${queueId}/serve-selected`,
    null,
    { params: { queueItemId, resourceId } }
  );
  return response.data;
};

export const completeQueueItem = async (
  queueItemId: string,
  status: "COMPLETED" | "NO_SHOW"
) => {
  await api.put(
    `/queue-items/${queueItemId}/complete`,
    null,
    { params: { status } }
  );
};

export const updateQueueItemUrgency = async (
  queueItemId: string,
  urgent: boolean
) => {
  const response = await api.put<QueueItem>(
    `/queue-items/${queueItemId}/urgent`,
    null,
    { params: { urgent } }
  );
  return response.data;
};

export const updatePreferredResource = async (
  queueItemId: string,
  preferredResourceId: string | null
) => {
  const response = await api.put<QueueItem>(
    `/queue-items/${queueItemId}/preferred-resource`,
    { preferredResourceId }
  );
  return response.data;
};

export async function getQueueItem(queueItemId: string): Promise<QueueItem> {
  const res = await api.get(`/queue-items/${queueItemId}`);
  return res.data;
}

export const getOrCreateTodayQueue = async (
  businessId: string
): Promise<Queue> => {
  return getOrCreateQueueByDate(businessId);
};

export const getQueuePublicByDate = async (
  businessId: string,
  queueDate?: string
): Promise<Queue> => {
  const response = await api.get<Queue>(
    `/queues/business/${businessId}/public`,
    { params: queueDate ? { queueDate } : undefined }
  );
  return response.data;
};

export const getTodayQueuePublic = async (
  businessId: string
): Promise<Queue> => {
  return getQueuePublicByDate(businessId);
};
