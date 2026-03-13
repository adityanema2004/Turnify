
export type ResourceStatus="AVAILABLE"|"BUSY"|"INACTIVE";

export interface Resource{
    resourceId:string;
    businessId:string;
    name:string;
    status:ResourceStatus
}