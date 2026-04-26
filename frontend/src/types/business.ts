
export interface Business{
    businessId:string;
    businessName:string;
    businessType:string;
    engineType?: "QUEUE" | "APPOINTMENT" | "RESOURCE";
    address?:string;
    contactNumber?:string;
    timezone?: string;
    cancellationPolicyJson?: string;
    createdAt:string
}
