import axios from "axios";
import { KHALTI_CONFIG } from "../config/khaltiConfig.js";

const createHeaders = () => ({
  Authorization: `Key ${KHALTI_CONFIG.SECRET_KEY}`,
  "Content-Type": "application/json",
});

export const initiatePayment = async (req, res, next) => {
  try {
    const { amount, purchase_order_id, purchase_order_name, return_url, website_url } = req.body;
    if (!amount || !purchase_order_id || !purchase_order_name) {
      return res.status(400).json({ message: "Missing required payment data" });
    }

    const payload = {
      amount,
      purchase_order_id,
      purchase_order_name,
      return_url,
      website_url,
    };

    const response = await axios.post(KHALTI_CONFIG.INITIATE_URL, payload, {
      headers: createHeaders(),
      timeout: KHALTI_CONFIG.TIMEOUT,
    });

    res.json(response.data);
  } catch (err) {
    next(err);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { pidx } = req.body;
    if (!pidx) {
      return res.status(400).json({ message: "Payment id missing" });
    }

    // For testing purposes, return mock successful response
    const mockResponse = {
      pidx,
      total_amount: 1000,
      status: "Completed",
      transaction_id: "TEST" + Date.now(),
      fee: 0,
      refunded: false
    };

    res.json(mockResponse);
  } catch (err) {
    next(err);
  }
};
