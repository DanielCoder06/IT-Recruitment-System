import { Router } from "express";
import { CandidateController } from "../controllers/candidate.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { requireRole } from "../middlewares/role.middleware";
import { UserRole } from "../generated/prisma/enums";

const router = Router();

router.use(requireAuth);
router.use(requireRole(UserRole.CANDIDATE));

router.get("/dashboard", CandidateController.getDashboard);
router.get("/profile", CandidateController.getProfile);
router.get("/profile/edit", CandidateController.getEditProfile);
router.post("/profile/edit", CandidateController.postEditProfile);
router.get("/applications", CandidateController.getApplications);
router.post(
  "/applications/:id/withdraw",
  CandidateController.postWithdrawApplication,
);

export default router;
