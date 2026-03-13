import api from "../utils/axios"

export const getMyBusiness=async()=>{
    console.log("Calling getMyBusiness");
    const response= await api.get("/businesses/me");
    console.log("Coming from /businesses/me getMyBusiness method ",response);
    return response.data;
}

export const getBusinessPublic = async (businessId: string) => {
  const response = await api.get(
    `/businesses/public/${businessId}`
  );
  return response.data;
};
