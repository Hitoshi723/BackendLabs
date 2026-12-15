// validate middleware-ийн цэвэрлэсэн утга: req.valid
declare global {
  namespace Express {
    interface Request {
      valid?: {
        body?: unknown;
        query?: unknown;
        params?: unknown;
      };
    }
  }
}
export {};
