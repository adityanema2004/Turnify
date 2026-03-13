import type { Resource } from "../types/resource";
import api from "../utils/axios";

export const getResourcesByBusiness=async(
    businessId:string
):Promise<Resource[]> =>{
    const response= await api.get<Resource[]>(`/resources/business/${businessId}`);
    return response.data;
};

export const getAvailableResources=async(
    businessId:string
):Promise<Resource[]> =>{
    const response=await api.get<Resource[]>(`resources/business/${businessId}/available`);
    return response.data;
};


export const getResources = async (businessId: string) => {
  const response = await api.get(
    `/resources/business/${businessId}`
  );
  return response.data;
};

export const createResource = async (
  businessId: string,
  name: string
) => {
  const response = await api.post("/resources", {
    businessId,
    name
  });
  return response.data;
};

export const updateResourceStatus = async (
  resourceId: string,
  status: "AVAILABLE" | "BUSY"
) => {
  await api.put(
    `/resources/${resourceId}/status?status=${status}`
  );
};

export const deleteResource = async (resourceId: string) => {
  await api.delete(`/resources/${resourceId}`);
};
export const makeResourceAvailable = async (resourceId: string) => {
  await api.patch(`/resources/${resourceId}/available`);
};

export const toggleResource = async (resourceId: string) => {
  const response = await api.put(`/resources/${resourceId}/toggle`);
  return response.data;
};