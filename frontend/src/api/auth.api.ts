import api from "../utils/axios";


export interface AuthResponse{
    token:string;
    email:string;
    name:string;
    role:string;
}

export async function login(email:string, password:string) {
    const res=await api.post<AuthResponse>("/auth/login",{
        email,
        password
    });
    return res.data;
}

export async function register(
    name:string,
    email:string,
    password:string
) {
    const res=await api.post<AuthResponse>("/auth/register",{
        name,
        email,
        password
    });
    return res.data;
}

