/**
 * Uploads an image file to ImgBB (Free Cloud Storage)
 * @param {File} file 
 * @param {string} apiKey - ImgBB API Key
 * @returns {Promise<string>} The uploaded image URL
 */
export const uploadImageToImgBB = async (file, apiKey) => {
  if (!apiKey) {
    throw new Error("ImgBB API Key is missing. Please add it in Storefront Settings.");
  }
  
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: 'POST',
    body: formData
  });

  if (!res.ok) {
    throw new Error("Failed to upload image. Please check your API key.");
  }

  const data = await res.json();
  return data.data.url; // The permanent direct image URL
};
