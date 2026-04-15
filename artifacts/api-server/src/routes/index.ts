import { Router, type IRouter } from "express";
import healthRouter from "./health";
import promptRouter from "./prompt";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(promptRouter);
router.use(adminRouter);

export default router;
