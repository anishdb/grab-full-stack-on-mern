import { Request, Response, NextFunction } from "express";

type AsyncHandlerCallback = (req: Request, res: Response, next: NextFunction) => Promise<any> | any;

function AsyncHandler(callback: AsyncHandlerCallback) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(callback(req, res, next)).catch((err) => next(err));
  };
}

export { AsyncHandler };