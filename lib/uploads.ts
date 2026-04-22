import { uploadImageFile } from "@/lib/storage";

export const saveUpload = (file: File) => uploadImageFile(file, "uploads");
