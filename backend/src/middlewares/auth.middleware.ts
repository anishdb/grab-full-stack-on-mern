import { Request, Response, NextFunction } from "express";
import { AsyncHandler } from "../utils/AsyncHandler";
import { ApiError } from "../utils/ApiError";
import jwt from "jsonwebtoken";
import User from "../models/user.model";

interface IDecoddedToken {
  userId: string;
  role: string;
}

const isAuthenticated = AsyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.split(" ")[1];

  if (!token) {
    throw new ApiError(401, "Unauthorized request, token missing");
  }

  let decodedToken: IDecoddedToken;

  try {
    decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!) as IDecoddedToken;
  } catch (error) {
    throw new ApiError(401, "Invalid or expired token");
  }

  const user = await User.findById(decodedToken.userId);

  if (!user) {
    throw new ApiError(401, "Unauthorized request, user not found");
  }

  req.user = user;
  next();
});

export { isAuthenticated };
