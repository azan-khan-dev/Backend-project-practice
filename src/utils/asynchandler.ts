// const asynchandler=()=>{

import { Request, Response, NextFunction } from "express";
//using promise and catch to handle the error in one place and we can use it in every controller
const asynchandler=(requestHandler:any)=>{
   return  (req:Request,res:Response,next:NextFunction)=>{
Promise.resolve(requestHandler(req,res,next)).catch((err)=>next(err))
}
}


    

//  using try catch block in every controller is a hectic task so we can use this asynchandler to handle the error in one place and we can use it in every controller
// const asynchandler=(fn:Function)=>async(req:Request,res:Response,next:NextFunction )=>{
// try {
//     await fn(req,res,next)
    
// } catch (err:any) {
//   res.status(err.code||500).json({
//     success: false,
//     message: err.message
//   })
// }
// }
export {asynchandler} 

