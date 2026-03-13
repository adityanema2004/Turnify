import type { Service } from "../types/service";
import api from "../utils/axios";

export const getAllServices=async():Promise<Service[]>=>{
    const response=await api.get<Service[]>("/services");
    return response.data;
}
export const getServices = async (businessId: string): Promise<Service[]> => {
  const response = await api.get(
    `/services/business/${businessId}`
  );
  return response.data.filter((s: any) => s.active === true);
};
export const createService = async (
  businessId: string,
  serviceName: string,
  averageDuration: number
) => {
  const response = await api.post("/services", {
    businessId,
    serviceName,
    averageDuration
  });
  return response.data;
};

export const updateService = async (
  serviceId: string,
  serviceName: string,
  averageDuration: number
) => {
  await api.put(`/services/${serviceId}`, {
    serviceName,
    averageDuration
  });
};

export const deleteService = async (serviceId: string) => {
  await api.delete(`/services/${serviceId}`);
};

export const toggleService = async (serviceId: string) => {
  const response = await api.put(`/services/${serviceId}/toggle`);
  return response.data;
};

export const getServicesAll = async (businessId: string): Promise<Service[]> => {
  const response = await api.get(
    `/services/business/${businessId}`
  );
  return response.data;
};
