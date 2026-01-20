import axios from "axios";
import { PostComments } from "../components";

export const API_URI = 'http://localhost:8800';




export const getGoogleSignUp = async (accessToken) => {
  try {
    const result = await axios.post(`${API_URI}/auth/google-signup`, {
      access_token: accessToken,
    });

    return result?.data;
  } catch (error) {
    const err = error.response?.data || error.response;
    console.error("Google Signup Error:", err);
    return err;
  }
};


export const getGoogleSignIn = async (token) => {
    try {
        const user = await axios
        .get("https://www.googleapis.com/oauth2/v3/userinfo", {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then((res) => res.data);

        if (user?.sub) {
            const data = {
                email: user.email,
            };
            const result = await axios.post(`${API_URI}/auth/login`, data);
            return result?.data;
        }
     
    }catch (error) {
        const err = error.response?.data || error.response;
        console.error("Google Signin Error:", err);
        return err;
    }
  
};
export const emailSignUp = async (data) => {
  try {
    const result = await axios.post(`${API_URI}/auth/register`, data);
    return result?.data;
  } catch (error) {
    const err = error.response?.data || error.response;
    console.log(error);
    return err;
  }
};

export const emailLogin = async (data) => {
  try {
    const result = await axios.post(`${API_URI}/auth/login`, data);
    return result?.data;
  } catch (error) {
    const err = error.response?.data || error.response;
    console.log(error);
    return err;
  }
};

export const getSinglePost = async (id) => {
    try {
        const {data} = await axios.get(`${API_URI}/posts/${id}`);

        return data?.data;
    } catch (error) {
        const err = error.response?.data || error.response;
        console.log(error);
        return err;
    }
};

export const getPostComments = async (id) => {
    try{
        const {data} = await axios.get(`${API_URI}/posts/comments/${id}`);

        return data?.data;
    }catch (error) {
        const err = error?.response?.data || error?.response;

        console.log(error);

        return err;
    }
};

export const postComments = async (id, token, data) => {
    try{
        const result = await axios.post(`${API_URI}/posts/comment/${id}`, data,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
            
        );

        return result?.data;
    }catch (error) {
        const err = error?.response?.data || error?.response;

        console.log(error);

        return err;
    }
};

export const deletePostComment = async (id, token,postId) => {
     try{
        const result = await axios.delete(`${API_URI}/posts/comment/${id}/${postId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        return result?.data;
    }catch (error) {
        const err = error?.response?.data || error?.response;

        console.log(error);

        return err;
    }
};


export const getWriterInfo = async (id) => {
    try{
        const {data} = await axios.get(`${API_URI}/users/get-user/${id}`);

        return data?.data;
    }catch (error) {
        const err = error?.response?.data || error?.response;

        console.log(error);

        return err;
    }
};


export const followWriter = async (id, token) => {
     try{
        const result = await axios.post(`${API_URI}/users/follower/${id}`, null ,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        return result?.data;
    }catch (error) {
        const err = error?.response?.data || error?.response;

        console.log(error);

        return err;
    }
};



