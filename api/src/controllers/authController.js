import { STATUS_CODES } from "../constants.js";
import * as authService from "../services/authService.js";
import { clearCookie, sendCookie } from "../utils/functions.js";

export const loginController = async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);

  sendCookie(res, accessToken, "accessToken", 60 * 60 * 1000);
  sendCookie(res, refreshToken, "refreshToken", 7 * 24 * 60 * 60 * 1000);

  res.status(STATUS_CODES.SUCCESS).json({ message: "Log In Successful", user });
};
export const logoutController = async (req, res) => {
  const { message } = await authService.logout(req.hashedRefreshToken);

  clearCookie(res, "accessToken");
  clearCookie(res, "refreshToken");

  res.status(STATUS_CODES.SUCCESS).json({ message });
};
export const refreshAccessTokenController = async (req, res) => {
  const accessToken = await authService.refreshAccessToken({
    id: req.user.id,
    email: req.user.email,
  });

  sendCookie(res, accessToken, "accessToken", 60 * 60 * 1000);
  res.status(STATUS_CODES.SUCCESS).json({ message: "Access token refreshed" });
};
export const getMeController = async (req, res) => {
  const user = req.user;
  res
    .status(STATUS_CODES.SUCCESS)
    .json({ message: "Request successfully", user });
};
