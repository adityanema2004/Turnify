
export type QueueStatus="ACTIVE"|"CLOSED";

export type QueueItemStatus="WAITING" | "SERVING" | "COMPLETED" | "NO_SHOW";

export interface ServiceSummary{
    serviceId:string;
    serviceName:string;
    duration:number;
}

export interface Queue{
    queueId:string;
    businessId:string;
    queueDate:string;
    status:QueueStatus;
}

export interface QueueItem{
    queueItemId:string;
    queuePosition:number;
    status:QueueItemStatus;
    
    estimatedStartTime?:string;
    joinedAt?:string;
    servedAt?:string;
    
    customerId:string;
    customerName:string;
    customerPhone?:string;

    services:ServiceSummary[];
    totalServiceDuration:number;

    assignedResourceId?:string;
}