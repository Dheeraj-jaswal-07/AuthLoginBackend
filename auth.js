import express from "express";
import axios from "axios";

const router = express.Router();

// STEP 1: Redirect to Google
router.get("/google", (req, res) => {
  const url =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "consent",
    });

  res.redirect(url);
});

// STEP 2: Google Callback
router.get("/google/callback", async (req, res) => {
  try {
    const { code } = req.query;

    // Exchange code for token
    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      {
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        code,
        grant_type: "authorization_code",
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      }
    );

    const { access_token } = tokenRes.data;

    // Get user info
    const userRes = await axios.get(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    res.json(userRes.data); // send user to frontend
  } catch (err) {
    res.status(500).json({ error: "Google login failed" });
  }
});

export default router;
