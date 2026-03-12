import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";

//create Interface for User to make model type safe
export interface IUser extends Document {
    username: string;
    email: string;
    fullname: string;
    avatar: string
    coverImage: string;
    watchHistory: Schema.Types.ObjectId[];// we will store the watch history as an array of ObjectId's which will reference the videos that the user has watched 
    password: string;
    refreshToken: string;
    isPasswordCorrect(password: string): Promise<boolean>;
    generateAccessToken(): string;
    generateRefreshToken(): string;


}
//create schema for User
const UserSchema = new mongoose.Schema<IUser>({
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    fullname: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    avatar: {
        type: String,// we will store the avatar as a url in the database cloudinary will return the url of the uploaded image and we will store that url in the database
        required: true
    },
    coverImage: {
        type: String,// we will store the coverImage as a url in the database cloudinary will return the url of the uploaded image and we will store that url in the database
    },
    watchHistory: [{
        type: Schema.Types.ObjectId,// we will store the watch history as an array of ObjectId's which will reference the videos that the user has watched
        ref: "Video"// we will reference the Video model to get the details of the videos that the user has watched
    }],
    password: {
        type: String,
        required: [true, "Password is required"],
        select: false

    }, refreshToken: {
        type: String,
        default: "",
        select: false
    }


}, {
    timestamps: true
})
//how to remove error in pre save hook of mongoose when we are using typescript
UserSchema.pre<IUser>("save", async function () {
    if (!this.isModified("password")) return

    this.password = await bcrypt.hash(this.password, 10);


})
//method to check if password is correct 
UserSchema.methods.isPasswordCorrect = async function (password: string) {
    return await bcrypt.compare(password, this.password)
}
//method to generate access token
UserSchema.methods.generateAccessToken = function () {
    const token = jwt.sign(
        {
            userId: this._id,
            email: this.email,
            username: this.username
        },
        process.env.ACCESS_TOKEN_SECRET as string,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY as SignOptions["expiresIn"]
        }
    )
    return token
}
UserSchema.methods.generateRefreshToken = function () {
    const token = jwt.sign(
        {
            userId: this._id,
           
        },
        process.env.REFRESH_TOKEN_SECRET as string,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY as SignOptions["expiresIn"]
        }
    )
    return token
}

export const User = mongoose.model<IUser>("User", UserSchema)