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
        include: {
          candidate: {
            include: { projects: { orderBy: { createdAt: "asc" } } },
          },
        },
      });
      if (!user) return res.redirect("/auth/login");

      let candidate = user.candidate;
      if (!candidate) {
        candidate = await prisma.candidate.create({
          data: { userId: user.id },
          include: { projects: true },
        });
      }

      res.render("candidate/profile", {
        title: "Hồ sơ cá nhân",
        user: user,
        candidate: candidate,
        success: req.query.success,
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
        include: {
          candidate: {
            include: { projects: { orderBy: { createdAt: "asc" } } },
          },
        },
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

      const {
        fullName,
        phone,
        address,
        dob,
        school,
        major,
        skills,
        bio,
        certificates,
        projectTitles,
        projectTimes,
        projectTechs,
        projectUrls,
        projectDescs,
      } = req.body;

      // 1. Cập nhật họ tên trên bảng User nếu có nhập
      if (fullName && fullName.trim()) {
        await prisma.user.update({
          where: { id: userId },
          data: { fullName: fullName.trim() },
        });
      }

      // 2. Xử lý mảng kỹ năng & chứng chỉ
      const skillArray = skills
        ? skills
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [];

      const certArray = certificates
        ? certificates
            .split(/\r?\n|,/)
            .map((c: string) => c.trim())
            .filter(Boolean)
        : [];

      // 3. Chuẩn hóa danh sách dự án cá nhân
      const toArray = (val: any) =>
        Array.isArray(val) ? val : val !== undefined ? [val] : [];

      const titles = toArray(projectTitles);
      const times = toArray(projectTimes);
      const techs = toArray(projectTechs);
      const urls = toArray(projectUrls);
      const descs = toArray(projectDescs);

      const projectsData = titles
        .map((title: string, idx: number) => ({
          title: String(title || "").trim(),
          timeRange: String(times[idx] || "").trim() || null,
          techStack: String(techs[idx] || "").trim() || null,
          repoUrl: String(urls[idx] || "").trim() || null,
          description: String(descs[idx] || "").trim() || null,
        }))
        .filter((p) => p.title.length > 0);

      // 4. Xử lý ngày sinh hợp lệ & làm sạch HTML của bio
      let parsedDob: Date | null = null;
      if (dob) {
        const d = new Date(dob);
        if (!isNaN(d.getTime())) {
          parsedDob = d;
        }
      }

      const cleanBio = bio
        ? sanitizeHtml(bio, {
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
          })
        : null;

      // 5. Lưu đồng bộ vào bảng Candidate & Project
      const baseData = {
        phone: phone?.trim() || null,
        address: address?.trim() || null,
        dob: parsedDob,
        school: school?.trim() || null,
        major: major?.trim() || null,
        skills: skillArray,
        certificates: certArray,
        bio: cleanBio,
      };

      await prisma.candidate.upsert({
        where: { userId: userId },
        update: {
          ...baseData,
          projects: {
            deleteMany: {}, // Xóa danh sách dự án cũ
            create: projectsData, // Ghi lại danh sách dự án mới
          },
        },
        create: {
          userId: userId,
          ...baseData,
          projects: {
            create: projectsData,
          },
        },
      });

      res.redirect("/candidate/profile?success=updated");
    } catch (error: any) {
      console.error("Lỗi cập nhật hồ sơ:", error);
      res.status(500).send("Lỗi cập nhật hồ sơ: " + error.message);
    }
  }

  // Hiển thị giao diện việc đã ứng tuyển
  static async getApplications(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.redirect("/auth/login");

      const userApplication = await prisma.application.findMany({
        where: { candidateId: userId },
        orderBy: { createdAt: "desc" },
        include: {
          job: {
            include: { company: { select: { fullName: true, email: true } } },
          },
        },
      });

      res.render("candidate/applications", {
        title: "Việc đã ứng tuyển",
        userApplication: userApplication,
        success: req.query.success,
        error: req.query.error,
      });
    } catch (error: any) {
      res.status(500).send("");
    }
  }

  // Xử lý rút đơn ứng tuyển,
  static async postWithdrawApplication(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) return res.redirect("/auth/login");

      const applicationId = req.params.id as string;
      const result = await prisma.application.deleteMany({
        where: { id: applicationId, candidateId: userId, status: "PENDING" },
      });

      if (result.count === 0) {
        const errorMsg = encodeURIComponent("Không thể thu hồi đơn ứng tuyển");
        return res.redirect(`/candididate/applications?error=${errorMsg}`);
      }
      const successMsg = encodeURIComponent("Rút đơn ứng tuyển thành công");
      return res.redirect(`/candidate/applications?success=${successMsg}`);
    } catch (error: any) {
      return res.status(500).send("Lỗi rút đơn " + error.message);
    }
  }
}
