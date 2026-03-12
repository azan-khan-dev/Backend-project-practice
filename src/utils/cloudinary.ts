import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

const uploadOnCloudinary = async (localfilepath: string) => {
  // Move config inside so env vars are loaded by the time this runs
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!,
  });

  try {
    if (!localfilepath) return null;

    console.log("📁 Uploading file:", localfilepath);
    console.log("📁 File exists:", fs.existsSync(localfilepath));

    const response = await cloudinary.uploader.upload(localfilepath, {
      resource_type: "auto",
      folder: "public/temp",  // ← files Cloudinary mein is folder mein jayenge
    });

    console.log("✅ Cloudinary upload success:", response.url);

    if (fs.existsSync(localfilepath)) {
      fs.unlinkSync(localfilepath);
    }

    return response;
  } catch (error: any) {
    console.error("❌ Cloudinary Error:", error?.message);

    if (fs.existsSync(localfilepath)) {
      fs.unlinkSync(localfilepath);
    }

    return null;
  }
};

export { uploadOnCloudinary };