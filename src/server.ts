import express, { Request, Response } from "express";
import { prisma } from "./configs/prisma.client";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import authRoute from "./routes/auth.route";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import adminRoute from "./routes/admin.route";
import companyRoute from "./routes/company.route";
import candidateRoute from "./routes/candidate.route";
import jobRoute from "./routes/job.route";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "../public")));

app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Middleware kiểm tra token
app.use(async (req: Request, res: Response, next) => {
  const token = req.cookies?.token;
  if (token) {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "fallback_secret",
      ) as { userId: string };

      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, fullName: true, email: true, role: true },
      });

      if (user) {
        req.user = user;
        res.locals.user = user;
      }
    } catch (e) {
      res.locals.user = null;
    }
  } else {
    res.locals.user = null;
  }
  res.locals.currentPath = req.path;
  next();
});

app.use("/auth", authRoute);
app.use("/admin", adminRoute);
app.use("/company", companyRoute);
app.use("/candidate", candidateRoute);
app.use("/jobs", jobRoute);

app.get("/", (req: Request, res: Response) => {
  res.render("home", { title: "Trang chủ hệ thống" });
});

app.listen(port, async () => {
  try {
    console.log("Connected Database successfully!");
    console.log(`Sever is running on http://localhost:${port}`);
  } catch (error) {
    console.log("Error");
  }
});
