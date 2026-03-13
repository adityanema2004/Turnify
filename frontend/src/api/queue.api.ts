import api from "../utils/axios";
import type { Queue,QueueItem } from "../types/queue";


export const getTodayQueue=async(
    businessId:string
):Promise<Queue>=>{
    const response=await api.post<Queue>(
        `/queues/business/${businessId}/today`
    );
    return response.data;
};

export const joinQueue=async(
    queueId:string,
    customerId:string,
    serviceIds:string[]
):Promise<QueueItem>=>{
    const response=await api.post<QueueItem>(`/queues/${queueId}/join`,
        serviceIds,
        {params:{customerId}}
    );
    return response.data;
};
// export const joinQueue = async (
//   queueId: string,
//   customerId: string,
//   serviceIds: string[]
// ) => {
//   const response = await api.post(
//     `/queues/${queueId}/join?customerId=${customerId}`,
//     serviceIds
//   );
//   return response.data;
// };
export const getQueueItems=async(
    queueId:string
):Promise<QueueItem[]>=>{
    const response=await api.get<QueueItem[]>(
        `/queues/${queueId}/items`
    );
    return response.data;
};

export const serveNext=async(
    queueId:string,
    resourceId:string
):Promise<QueueItem | null>=>{
    const response=await api.post<QueueItem|null>(
        `/queues/${queueId}/serve-next`,
        null,
        {params:{resourceId}}
    );
    return response.data;
};

export const completeQueueItem=async(
    queueItemId:string,
    status:"COMPLETED" | "NO_SHOW"
)=>{
    await api.put(
        `/queue-items/${queueItemId}/complete`,
        null,
        {params:{status}}
    );
};

// 🔹 CUSTOMER / READ-ONLY
export async function getQueueItem(queueItemId: string):Promise<QueueItem>{
  const res = await api.get(`/queue-items/${queueItemId}`);
  return res.data;
};


export const getOrCreateTodayQueue = async (
  businessId: string
): Promise<Queue> => {

  const response = await api.post(
    `/queues/business/${businessId}/today`
  );

  return response.data;
};

// 🔹 PUBLIC — fetch today's queue without auth (for customer join flow)
export const getTodayQueuePublic = async (
  businessId: string
): Promise<Queue> => {

  const response = await api.get(
    `/queues/business/${businessId}/today/public`
  );

  return response.data;
};






