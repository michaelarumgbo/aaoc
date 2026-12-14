import { STATUS_CODES } from "../constants";
import * as authService from "../services/authService.js";
import { sendCookie } from "../utils/functions.js";

export const loginController = async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);

  sendCookie(res, accessToken, "accessToken", 60 * 60 * 1000);
  sendCookie(res, refreshToken, "refreshToken", 7 * 24 * 60 * 60 * 1000);

  res.status(STATUS_CODES.SUCCESS).json({ message: "Log In Successful", user });
};
export const logoutController = async (req, res) => {};
export const refreshAccessTokenController = async (req, res) => {};
export const getMeController = async (req, res) => {};
