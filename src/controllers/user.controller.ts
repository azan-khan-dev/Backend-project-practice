import { Request, Response } from "express";
import multer from "multer";
import { asynchandler } from "../utils/asynchandler";
import { ApiError } from "../utils/ApiError";
import { User } from "../models/user.model";
import { uploadOnCloudinary } from "../utils/cloudinary";
import { ApiResponse } from "../utils/ApiResponse";
import { triggerAsyncId } from "node:async_hooks";
import { secureHeapUsed } from "node:crypto";


const generate_access_And_Refresh_Tokens = async (userId: any) => {
    try {
        const user = await User.findById(userId)
        //check if user exists
        if (!user) throw new ApiError(404, "User not found")
            //generate access and refresh tokens
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false});

        return {
            accessToken,
            refreshToken
        }



    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating access and refresh tokens")

    }
}

const registerUser = asynchandler(async (req: Request, res: Response) => {
    // decription of the function
    // 1. get the file from the request
    const files = req.files as {
        avatar?: Express.Multer.File[];
        coverImage?: Express.Multer.File[];
    };
    // 2. get the data from the request
    const { fullname, username, email, password } = req.body;
    // 3. validate the data
    if ([fullname, username, email, password].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "All fields are required");
    }
    // 4. check if the user already exists
    const existedUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existedUser) {
        throw new ApiError(409, "User already exists");
    }
    // 5. upload the file
    const avatarLocalPath = files?.avatar?.[0]?.path;
    const coverImageLocalPath = files?.coverImage?.[0]?.path;
    // 6. check if the file is uploaded
    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar is required");
    }
    // 7. upload the  file what is happening here is that if the file is not uploaded then it will return null 
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    // 8. upload the file what is happening here is that if the file is not uploaded then it will return null
    const coverImage = coverImageLocalPath          // ✅ check pehle
        ? await uploadOnCloudinary(coverImageLocalPath)
        : null;

    if (!avatar) {
        throw new ApiError(500, "Avatar upload failed");
    }




    const user = await User.create({
        fullname,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email: email.toLowerCase(),
        username: username.trim().toLowerCase(),
        password,
    });

    const createdUser = await User.findById(user._id).select("-password -refreshToken");

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong — user creation failed");
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "User created successfully")
    );
});
const loginUser = asynchandler(async (req: Request, res: Response) => {
    //get data from request
    const { email, username, password } = req.body;
    //validate data username or email
    if (!username || !email) {
        throw new ApiError(400, "username or email is required")

    }
    //check if user exists
    const user = await User.findOne({ $or: [{ email: email.toLowerCase(), username: username.toLowerCase() }] })
    if (!user) {
        throw new ApiError(404, "User does not exist")
    }
    //check if password is correct
    const isPasswordValid = await user.isPasswordCorrect(password)
    if (!isPasswordValid) {
        throw new ApiError(401, "Password is incorrect")
    }

    //generate access and refresh tokens
   const {accessToken,refreshToken} = await generate_access_And_Refresh_Tokens(user._id)

    //send access and refresh tokens want to update user after generating tokens
    user.refreshToken = refreshToken
    await user.save({validateBeforeSave: false})
    //creating loggedInUser 
    const loggedInUser=user.toObject()
    
    //send access token
const options={
    httpOnly:true,
    secure:true,
}
return res.status(200)
.cookie("accessToken",accessToken,options)
.cookie("refreshToken",refreshToken,options)
.json(
    new ApiResponse(200,
        {user:loggedInUser,accessToken,refreshToken},
        "User logged in successfully"

)
)
    //send secure cookies

    //send response
});
const logoutUser=asynchandler(async(req:Request,res:Response)=>{
await User.findByIdAndUpdate(req.user?._id,{
   $set:{
        refreshToken:undefined

    }
},
{new:true}
 
)
const options={
    httpOnly:true,
    secure:true
}
//
return res.status(200)
.clearCookie("accessToken",options)
.clearCookie("refreshToken",options)
.json(new ApiResponse(200,null,"User logged out successfully"))

        
})
export {
    registerUser,
    loginUser,
    logoutUser
};