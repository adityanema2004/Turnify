import type { Business } from "../types/business"
import api from "../utils/axios"

export const createBusiness=async(
    business:Partial<Business>
):Promise<Business>=>{
    const response= await api.post<Business>("/businesses",business);
    return response.data;
};

export const getAllBusinesses=async ():Promise<Business[]>=>{
    const response= await api.get<Business[]>("/businesses");
    return response.data;
};

// 🔹 PUBLIC — fetch business info without auth (for customer landing page)
export const getBusinessPublic = async (
  businessId: string
): Promise<Business> => {
  const response = await api.get(`/businesses/public/${businessId}`);
  return response.data;
};
