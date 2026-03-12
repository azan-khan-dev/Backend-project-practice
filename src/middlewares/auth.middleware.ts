import { ApiResponse } from "../utils/ApiResponse";
import { Request,Response, NextFunction } from "express";
import { asynchandler } from "../utils/asynchandler";
import  Jwt, { JwtPayload }  from "jsonwebtoken";
import { User } from "../models/user.model";
interface JwtPayloadWithId extends JwtPayload{
    _id:string
}
export const verifyjwt=asynchandler(async(req:Request,_:Response,next:NextFunction )=>{

   try {
     const token=req.cookies?.accessToken||req.headers["authorization"]?.replace("Bearer ","")
     if(!token) {
            //throw new ApiResponse(401,"Unauthorized Request")
         throw new ApiResponse(401,"Unauthorized Request")
     }
    const decodedToken=Jwt.verify(token!,process.env.ACCESS_TOKEN_SECRET! )as JwtPayloadWithId;
     const user=await User.findById(decodedToken?._id).select("-password -refreshToken")
     if(!user) {
         throw new ApiResponse(401,"Invalid Access Token")
         
     }
     req.user=user
     next()
   } catch (error:unknown) {
    if(error instanceof Error) {
        throw new ApiResponse(401,error.message)
    }
    throw new ApiResponse(401,"invalid Access Token")
    
   }
})