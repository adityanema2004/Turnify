import { AxiosError } from "axios";
import type { ApiError } from "../types/api-error";


export class ApiException extends Error{
    status:number;
    path?:string;

    constructor(apiError:ApiError){
        super(apiError.message);
        this.status=apiError.status;
        this.path=apiError.path;
    }
}

export const handleApiError=(error:unknown):never=>{
    if(error instanceof AxiosError && error.response){
        const apiError=error.response.data as ApiError;
        throw new ApiException(apiError);
    }
    throw new Error("Unexpected error occured");
};

