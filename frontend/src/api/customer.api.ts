import type { Customer } from "../types/customer";
import type { QueueItem } from "../types/queue";
import api from "../utils/axios";

/* =========================
   CUSTOMER APIs
========================= */

// Create customer
export const createCustomer = async (
  customer: Partial<Customer>
): Promise<Customer> => {

  const response = await api.post<Customer>(
    "/customers",
    customer
  );

  return response.data;
};


/* =========================
   PUBLIC QUEUE APIs
========================= */

// Join queue
export const joinQueue = async (
  queueId: string,
  customerId: string,
  serviceIds: string[]
): Promise<QueueItem> => {

  const response = await api.post<QueueItem>(
    `/queues/${queueId}/join?customerId=${customerId}`,
    serviceIds
  );

  return response.data;
};


// Get single queue item (tracking)
export const getQueueItem = async (
  queueItemId: string
): Promise<QueueItem> => {

  const response = await api.get<QueueItem>(
    `/queues/queue-items/${queueItemId}`
  );

  return response.data;
};
