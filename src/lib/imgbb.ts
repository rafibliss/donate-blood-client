interface ImgBBResponse {
  success: boolean;
  data?: {
    url: string;
    display_url: string;
    delete_url?: string;
  };
  error?: {
    message?: string;
  };
}

export async function uploadImageToImgBB(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("Missing NEXT_PUBLIC_IMGBB_API_KEY environment variable.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body: formData,
    }
  );

  const result = (await response.json()) as ImgBBResponse;

  if (!response.ok || !result.success || !result.data?.display_url) {
    throw new Error(result.error?.message ?? "Failed to upload image to ImgBB.");
  }

  return result.data.display_url;
}
