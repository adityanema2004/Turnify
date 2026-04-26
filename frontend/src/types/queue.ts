
export type QueueStatus="ACTIVE"|"CLOSED";

export type QueueItemStatus="WAITING" | "SERVING" | "COMPLETED" | "NO_SHOW";

export interface ServiceSummary{
    serviceId:string;
    serviceName:string;
    duration:number;
    price:number;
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
    queueDate?:string;
    urgent:boolean;
    preferredResourceId?:string;
    
    estimatedStartTime?:string;
    joinedAt?:string;
    servedAt?:string;
    completedAt?:string;
    
    customerId:string;
    customerName:string;
    customerPhone?:string;

    services:ServiceSummary[];
    totalServiceDuration:number;
    totalCost:number;

    assignedResourceId?:string;
}
