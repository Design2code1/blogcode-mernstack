
import { toast } from "sonner";
import axios from "axios";

export function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}



export const saveUserInfo = (user, signIn) => {
  localStorage.setItem(
    "userInfo",
    JSON.stringify({ user: user?.user, token: user.token })
  );

  signIn({user: user?.user, token: user.token});
  toast.success(user?.message);

  setTimeout(() => {
    window.history.back();
  }, 1500);
};




export const uploadFile = async (setFileURL, file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "blog_app"); 
    formData.append("cloud_name", "dell10o8j");       

    const response = await axios.post(
      "https://api.cloudinary.com/v1_1/dell10o8j/image/upload",
      formData
    );

    if (response.data.secure_url) {
      console.log("Successfully uploaded to Cloudinary");
      setFileURL(response.data.secure_url);
    } else {
      throw new Error("Cloudinary upload failed");
    }
  } catch (error) {
    console.error("Upload error:", error.message);
  }
};


export const updateURL = ({ page, navigate, location, cat}) => {
  const params = new URLSearchParams();

  if(cat) {
    params.set("cat", cat);
  }

  if (page && page > 1) {
    params.set("page", page);
  }

  const newURL = `${location.pathname}?${params.toString()}`;
  navigate(newURL, { replace: true });

  return newURL;
};
