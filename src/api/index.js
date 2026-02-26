import { authApi } from "./auth";
import { ridesApi } from "./rides";
import { driversApi } from "./drivers";
import { walletApi } from "./wallet";
import { messagesApi } from "./messages";
import { notificationsApi } from "./notifications";

export const api = {
  auth: authApi,
  rides: ridesApi,
  drivers: driversApi,
  wallet: walletApi,
  messages: messagesApi,
  notifications: notificationsApi,
};
