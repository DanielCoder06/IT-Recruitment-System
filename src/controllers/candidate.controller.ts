import { Request, Response } from "express";
import { prisma } from "../configs/prisma.client";

export class CandidateController {
  static getDashboard(req: Request, res: Response) {
    res.render("candidate/dashboard", {
      title: "Dashboard Ứng viên",
      user: req.user,
    });
  }

  //Hiển thị giao diện thông tin cá nhân
  static async getProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { candidate: true },
      });

      if (!user) return res.redirect("/auth/login");

      let candidate = user.candidate;
      if (!candidate) {
        candidate = await prisma.candidate.create({
          data: { userId: user.id },
        });
      }

      res.render("candidate/profile", {
        title: "Hồ sơ cá nhân",
        user: user,
        candidate: candidate,
      });
    } catch (error: any) {
      res.status(500).send("Lỗi tải hồ sơ: " + error.message);
    }
  }

  //Hiển thị giao diện chỉnh sửa profile
  static async getEditProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { candidate: true },
      });

      if (!userId || !user) return res.redirect("/candidate/profile");

      res.render("candidate/edit-profile", {
        title: "Chỉnh sửa thông tin hồ sơ",
        user: user,
        candidate: user.candidate || {},
      });
    } catch (error: any) {
      res.status(500).send("Lỗi tải trang: " + error.message);
    }
  }
}
