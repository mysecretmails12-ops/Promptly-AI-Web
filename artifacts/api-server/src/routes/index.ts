import { Router, type IRouter } from "express";
import healthRouter from "./health";
import promptRouter from "./prompt";

const router: IRouter = Router();

router.use(healthRouter);
router.use(promptRouter);

export default router;
