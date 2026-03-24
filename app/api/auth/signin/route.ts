// pages/api/auth/signin.ts
import jwt from "jsonwebtoken";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

const JWT_SECRET = process.env.JWT_SECRET as string;

export async function POST(req: Request, res: Response) {
  await dbConnect();

  const { email, password } = await req.json();

  if (!email || !password) {
    return Response.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  const user: User|null = await User.findOne({ email });

  if (!user) {
    return Response.json({ error: "User does not exist" }, { status: 401 });
  }

  const isPasswordValid = await user.isValidPassword(password);
  if (!isPasswordValid) {
    return Response.json({ error: "Password is not correct" }, { status: 401 });
  }

  const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, {
    expiresIn: "1d",
  });

  return Response.json({ user, token }, { status: 200 });
}
