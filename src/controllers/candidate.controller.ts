import { Request, Response } from "express";
import { prisma } from "../configs/prisma.client";
import sanitizeHtml from "sanitize-html";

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

  static async postEditProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.redirect("/auth/login");
      }

      const { phone, address, dob, school, major, skills, bio } = req.body;
      const parsedDob = dob ? new Date(dob) : null;
      const skillArray = skills
        ? skills
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [];

      const cleanBio = sanitizeHtml(bio, {
        allowedTags: [
          "p",
          "br",
          "strong",
          "em",
          "u",
          "h2",
          "h3",
          "ul",
          "ol",
          "li",
          "a",
        ],
        allowedAttributes: { a: ["href", "target"] },
      });

      await prisma.candidate.upsert({
        where: { userId: userId },
        update: {
          phone: phone || null,
          address: address || null,
          dob: parsedDob,
          school: school || null,
          major: major || null,
          skills: skillArray,
          bio: cleanBio,
        },
        create: {
          userId: userId,
          phone: phone || null,
          address: address || null,
          dob: parsedDob,
          school: school || null,
          major: major || null,
          skills: skillArray,
          bio: cleanBio,
        },
      });

      res.redirect("/candidate/profile?success=updated");
    } catch (error: any) {
      res.status(500).send("Lỗi cập nhật hồ sơ: " + error.message);
    }
  }
}
