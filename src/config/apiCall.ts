import axios from "axios";
import apiUrl from "./apiUrl";

const apiCall = async (
  method: string,
  path: string,
  data?: any,
  params?: any,
  headers?: any
) => {
  try {
    const response = await axios({
      method,
      url: `${apiUrl}${path}`,
      data,
      params,
      headers,
    });
    return response.data;
  } catch (error: any) {
    if (
      error.response?.data?.error == 401 &&
      error.response?.data?.message == "Access token is expired"
    ) {
      let origin = window.location.origin;
      window.location.href = origin;
    }
    throw error;
  }
};

export default apiCall;
