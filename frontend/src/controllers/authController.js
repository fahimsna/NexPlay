import {
  loginService,
  registerService,
  logoutService,
} from "../services/authService";
import { getErrorMessage } from "../api/config";

// ======================
// Login Controller
// ======================
export const login = async (credentials, auth) => {
  try {
    const data = await loginService(credentials);

    auth.login(data.user, data.token);

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, "Login failed"),
    };
  }
};

// ======================
// Register Controller
// ======================
export const register = async (formData) => {
  try {
    const data = await registerService(formData);

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, "Registration failed"),
    };
  }
};

// ======================
// Logout Controller
// ======================
export const logout = async (auth) => {
  try {
    await logoutService();

    auth.logout();

    return {
      success: true,
    };
  } catch (error) {
    auth.logout();

    return {
      success: true,
    };
  }
};
