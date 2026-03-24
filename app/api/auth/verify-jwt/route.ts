import jwt from "jsonwebtoken";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

const JWT_SECRET = process.env.JWT_SECRET as string;

export async function POST(req: Request) {
  await dbConnect();
  const authHeader = req.headers.get("authorization");

  if (!authHeader) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user: User|null = await User.findById(decoded.userId);
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { password, ...filteredUser } = user.toObject();

    const refUserData = await User.find({ referrer: user._id });
    const refUsers = refUserData.map((user) => {
      const { password, ...userWithoutPassword } = user.toObject();
      const { apiKey, ...planWithoutApiKey } = userWithoutPassword.plan;
      return {
        ...userWithoutPassword,
        plan: planWithoutApiKey
      };
    });
    return Response.json({ user: filteredUser, refUsers }, { status: 200 });
  } catch (error) {
    return Response.json({ error: "Token is not valid" }, { status: 500 });
  }
}
