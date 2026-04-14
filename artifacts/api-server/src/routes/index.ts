import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import departmentsRouter from "./departments";
import coursesRouter from "./courses";
import subjectsRouter from "./subjects";
import studentsRouter from "./students";
import teachersRouter from "./teachers";
import applicationsRouter from "./applications";
import attendanceRouter from "./attendance";
import marksRouter from "./marks";
import learningRecordsRouter from "./learning_records";
import peerRecordsRouter from "./peer_records";
import certificatesRouter from "./certificates";
import announcementsRouter from "./announcements";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(departmentsRouter);
router.use(coursesRouter);
router.use(subjectsRouter);
router.use(studentsRouter);
router.use(teachersRouter);
router.use(applicationsRouter);
router.use(attendanceRouter);
router.use(marksRouter);
router.use(learningRecordsRouter);
router.use(peerRecordsRouter);
router.use(certificatesRouter);
router.use(announcementsRouter);
router.use(dashboardRouter);

export default router;
