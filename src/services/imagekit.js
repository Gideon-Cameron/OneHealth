import { upload } from "@imagekit/react";

const AUTH_ENDPOINT = "http://localhost:3001/api/imagekit-auth";

export async function uploadImage(file, onProgress) {
  try {
    // 1. Request temporary authentication details from our backend
    const authResponse = await fetch(AUTH_ENDPOINT);

    if (!authResponse.ok) {
      throw new Error("Could not authenticate with ImageKit.");
    }

    const authData = await authResponse.json();

    // 2. Upload the selected image to ImageKit
    const uploadedFile = await upload({
      file,
      fileName: file.name,
      token: authData.token,
      expire: authData.expire,
      signature: authData.signature,
      publicKey: authData.publicKey,
      folder: "/blog-posts",
      useUniqueFileName: true,

      // 3. Track upload progress
      onProgress: (event) => {
        if (event.total) {
          const percentage = Math.round(
            (event.loaded / event.total) * 100
          );

          onProgress?.(percentage);
        }
      },
    });

    // 4. Return the uploaded image information
    return uploadedFile;

  } catch (error) {
    console.error("Image upload failed:", error);
    throw error;
  }
}