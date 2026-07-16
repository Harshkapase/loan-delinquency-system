import axios from "axios";

// =====================================================
// AXIOS INSTANCE
// =====================================================

const API = axios.create({

  baseURL: "http://127.0.0.1:8000",

  headers: {
    "Content-Type": "application/json",
  },
});

export default API;

// =====================================================
// PREDICT CUSTOMER
// =====================================================

export async function predictCustomer(customerId) {

  try {

    const response = await API.post(

      "/predict",

      {
        customer_id: Number(customerId),
      }
    );

    return response.data;

  } catch (error) {

    console.error(
      "Prediction Error:",
      error
    );

    return {

      success: false,

      message:
        "Backend connection failed",
    };
  }
}

// =====================================================
// GET METRICS
// =====================================================

export async function getMetrics() {

  try {

    const response =
      await API.get("/metrics");

    return response.data;

  } catch (error) {

    console.error(
      "Metrics Error:",
      error
    );

    return null;
  }
}

// =====================================================
// GET DASHBOARD STATS
// =====================================================

export async function getDashboardStats() {

  try {

    const response =
      await API.get(
        "/dashboard-stats"
      );

    return response.data;

  } catch (error) {

    console.error(
      "Dashboard Error:",
      error
    );

    return {

      success: false,
    };
  }
}

// =====================================================
// GET ALERTS
// =====================================================

export async function getAlerts() {

  try {

    const response =
      await API.get("/alerts");

    return response.data;

  } catch (error) {

    console.error(
      "Alerts Error:",
      error
    );

    return {

      success: false,
      alerts: [],
    };
  }
}

// =====================================================
// GET ALL CUSTOMERS
// =====================================================

export async function getCustomers() {

  try {

    const response =
      await API.get("/customers");

    return response.data;

  } catch (error) {

    console.error(
      "Customers Error:",
      error
    );

    return {

      success: false,
      customers: [],
    };
  }
}

// =====================================================
// GET SINGLE CUSTOMER
// =====================================================

export async function getCustomer(customerId) {

  try {

    const response =
      await API.get(
        `/customer/${customerId}`
      );

    return response.data;

  } catch (error) {

    console.error(
      "Customer Error:",
      error
    );

    return {

      success: false,
    };
  }
}