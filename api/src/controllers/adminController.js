import pool from "../config/db.js";
import { STATUS_CODES } from "../constants.js";
import * as adminService from "../services/adminService.js";

export const createAgentController = async (req, res) => {
  const { agent } = await adminService.createAgent(req.body);

  res.status(STATUS_CODES.CREATED).json({ message: "Agent Created", agent });
};
export const suspendAgentController = async (req, res) => {
  const agentId = req.params.agentId;
  const { message } = await adminService.suspendAgent(agentId);

  res.status(STATUS_CODES.SUCCESS).json({ message });
};
export const getAgentController = async (req, res) => {
  const agentId = req.params.agentId;
  const { agent } = await adminService.getAgent(agentId);

  res.status(STATUS_CODES.CREATED).json({ message: "Agent Retrieved", agent });
};
export const getAgentsController = async (req, res) => {
  const { agents } = await adminService.getAgents();

  res
    .status(STATUS_CODES.CREATED)
    .json({ message: "Agents Retrieved", agents });
};
export const getBookingController = async (req, res) => {
  const bookings = await adminService.getBookings();

  res
    .status(STATUS_CODES.CREATED)
    .json({ message: "Bookings Retrieved", bookings });
};
export const getClientsController = async (req, res) => {
  const { clients } = await adminService.getClients();

  res
    .status(STATUS_CODES.CREATED)
    .json({ message: "Clients Retrieved", clients });
};
export const getClosedCosultationsController = async (req, res) => {
  const { consultations } = await adminService.getClosedConsultations();

  res
    .status(STATUS_CODES.CREATED)
    .json({ message: "Consultations Retrieved", consultations });
};
