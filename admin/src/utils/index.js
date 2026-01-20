import axios from "axios"; 


export const API_URI = "http://localhost:8800";


export const uploadFile = async (setFileURL, file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "blog_app"); // Replace this
    formData.append("cloud_name", "dell10o8j");       // Replace this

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

export function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }

  return num.toString();
}

export function getInitials(fullName) {
  const names = fullName.split(" "); //code wave asante

  const initials = names.slice(0, 2).map((name) => name[0].toUpperCase());

  const initialsStr = initials.join("");

  return initialsStr;
}

export function createSlug(title) {
  return title
    .toLowerCase()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w-]+/g, "") // Remove non-word characters
    .replace(/--+/g, "-") // Replace multiple - with single -
    .replace(/^-+/, "") // Trim - from start of text
    .replace(/-+$/, ""); // Trim - from end of text
}

export const updateURL = ({ page, navigate, location }) => {
  const params = new URLSearchParams();

  if (page && page > 1) {
    params.set("page", page);
  }

  const newURL = `${location.pathname}?${params.toString()}`;
  navigate(newURL, { replace: true });

  return newURL;
};
