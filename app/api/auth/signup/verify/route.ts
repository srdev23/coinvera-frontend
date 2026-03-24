import jwt from "jsonwebtoken";
import User from "@/models/User";
import dbConnect from "@/lib/mongodb";
import { PendingUser } from "@/models/PendingUser";
import { PLAN_INFO, generateApiKey } from "@/lib/utils";

const JWT_SECRET = process.env.JWT_SECRET as string;

export async function GET(req: Request) {
  await dbConnect();

  try {
    // Get token and type from URL
    const url = new URL(req.url);
    const token = url.searchParams.get("token");

    if (!token) {
      return Response.json({ error: "Token is required" }, { status: 400 });
    }

    // Find the pending user with this token
    const pendingUser = await PendingUser.findOne({
      verificationToken: token,
      tokenExpires: { $gt: new Date() },
    });

    if (!pendingUser) {
      return Response.json(
        { error: "Invalid or expired verification token" },
        { status: 400 }
      );
    }

    // Check if a user with this email already exists (could happen if they try to sign up again)
    const existingUser = await User.findOne({ email: pendingUser.email });
    if (existingUser) {
      await PendingUser.deleteOne({ _id: pendingUser._id });
      return Response.json(
        { error: "User with this email already exists" },
        { status: 409 }
      );
    }

    // Generate API key for the user
    const apiKey = generateApiKey();

    // Set plan expiration date (1 month from now)
    const planExpirationDate = new Date();
    planExpirationDate.setMonth(planExpirationDate.getMonth() + 1);

    // Create the verified user
    const newUser = new User({
      name: pendingUser.name,
      email: pendingUser.email,
      password: pendingUser.password, // Password is already hashed
      referrer: pendingUser.referrer || null,
      plan: {
        apiKey,
        credits: PLAN_INFO["free"].totalCredits,
        to_t: planExpirationDate,
      },
    });

    await newUser.save();

    // Delete the pending user
    await PendingUser.deleteOne({ _id: pendingUser._id });

    // Generate JWT token
    const jwtToken = jwt.sign(
      { userId: newUser._id, email: newUser.email },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Return success with credentials for auto-login
    return Response.json(
      {
        message: "Email verified and account created successfully",
        token: jwtToken,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error verifying token:", error);
    return Response.json({ error: "Failed to verify token" }, { status: 500 });
  }
}
