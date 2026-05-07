export const DB_NAME = "grab";
export const Api_Version_1 = "/api/v1";

export interface ICookieOptions {
  httpOnly: boolean;
  secure: boolean;
}

export const options: ICookieOptions = {
  httpOnly: true,
  secure: true,
};
