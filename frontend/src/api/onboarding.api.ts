import api from "../utils/axios"

export const getMyBusiness=async()=>{
    const response= await api.get("/businesses/me");
    return response.data;
}

export const getBusinessPublic = async (businessId: string) => {
  const response = await api.get(
    `/businesses/public/${businessId}`
  );
  return response.data;
};
