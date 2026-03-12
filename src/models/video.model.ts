import mongoose, {Schema} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";
export interface IVideo{
    videoFile:string;// we will store the video file as a url in the database cloudinary will return the url of the uploaded video and we will store that url in the database
    thumbnail:string;// we will store the thumbnail as a url in the database cloudinary will return the url of the uploaded image and we will store that url in the database
    title:string;
    description:string;
    duration:number;
    views:number;
    ispublished:boolean;
    owner:Schema.Types.ObjectId;// we will store the owner of the video as an ObjectId which will reference the user who uploaded the video
}
const videoSchema:Schema=new mongoose.Schema<IVideo>({
    videoFile:{
        type:String,
        required:true
    },thumbnail:{
        type:String,
        required:true
    },
    title:{
        type:String,
        required:true,
        trim:true,
    },
    description:{
        type:String,
        required:true
    },
    duration:{
        type:Number,
        required:true
    },
    views:{
        type:Number,
        default:0
    },
    ispublished:{
        type:Boolean,
        default:true
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User",
        required:true
    }

},{timestamps:true})

videoSchema.plugin(mongooseAggregatePaginate);
export const Video=mongoose.model<IVideo>("Video",videoSchema);
