import Users from "../models/userModel.js";
import { compareString, createJWT, hashString } from "../utils/index.js";
import { sendVerificationEmail } from "../utils/sendEmail.js";
import axios from "axios";



export const register = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      image,
      accountType,
      provider,
    } = req.body;

    //validate fileds
    if (!(firstName || lastName || email || password)) {
      return next(new Error("Provide Required Fields!"));
    }

    if (accountType === "Writer" && !image)
      return next(new Error("Please provide profile picture"));

    const userExist = await Users.findOne({ email });

    if (userExist) {
      return next(new Error("Email Address already exists. Try Login"));
    }

    const hashedPassword = await hashString(password);

    const user = await Users.create({
      name: firstName + " " + lastName,
      email,
      password: !provider ? hashedPassword : "",
      image,
      accountType,
      provider,
    });

    user.password = undefined;

    const token = createJWT(user?._id);

    //send email verification if account type is writer
    if (accountType === "Writer") {
      try {
        await sendVerificationEmail(user, res, token);
      } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Failed to send verification email" });
      }
    } else {
      res.status(201).json({
        success: true,
        message: "Account created successfully",
        user,
        token,
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

export const googleSignUp = async (req, res, next) => {
  const { access_token } = req.body;

  try {
    // Fetch user info from Google API
    const response = await axios.get("https://www.googleapis.com/oauth2/v1/userinfo", {

      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });
     

    const userInfo = response.data;

    if (!userInfo || !userInfo.email) {
      return res.status(400).json({ success: false, message: "Invalid Google access token" });
    }

    // Check if user already exists
    const userExist = await Users.findOne({ email: userInfo.email });

    if (userExist) {
      return res.status(400).json({ success: false, message: "Email already exists. Try login." });
    }

    // Create new user
    const newUser = await Users.create({
      name: userInfo.name,
      email: userInfo.email,
      image: userInfo.picture,
      provider: "Google",
      emailVerified: userInfo.email_verified,
    });

    newUser.password = undefined;

    const token = createJWT(newUser._id);

    res.status(201).json({
      success: true,
      message: "Google account created successfully",
      user: newUser,
      token,
    });
  } catch (error) {
    console.error("Google Sign-Up Error:", error.message);
    res.status(500).json({ success: false, message: "Google sign-up failed" });
  }
};
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    //validation
    if (!email) {
      return next("Please Provide User Credentials");
    }

    // find user by email
    const user = await Users.findOne({ email }).select("+password");

    if (!user) {
      return next("Invalid email or password");
    }

    // Google account signed in
    if (!password && user?.provider === "Google") {
      const token = createJWT(user?._id);

      return res.status(201).json({
        success: true,
        message: "Login successfully",
        user,
        token,
      });
    }

    // compare password
    const isMatch = await compareString(password, user?.password);

    if (!isMatch) {
      return next("Invalid email or password");
    }

    //if (user?.accountType === "Writer" && !user?.emailVerified) {
     // return next("Please verify your email address.");
   // }
    

    user.password = undefined;

    const token = createJWT(user?._id);

    res.status(201).json({
      success: true,
      message: "Login successfully",
      user,
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(404).json({ success: "failed", message: error.message });
  }
};
