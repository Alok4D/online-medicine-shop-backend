/* eslint-disable @typescript-eslint/no-inferrable-types */
import axios from "axios";
import config from "../config";

const getBaseUrl = () => {
  return config.paypal.mode === "sandbox"
    ? "https://api-m.sandbox.paypal.com"
    : "https://api-m.paypal.com";
};

export const generateAccessToken = async () => {
  const auth = Buffer.from(
    `${config.paypal.clientId}:${config.paypal.clientSecret}`,
  ).toString("base64");

  const response = await axios.post(
    `${getBaseUrl()}/v1/oauth2/token`,
    "grant_type=client_credentials",
    {
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    },
  );

  return response.data.access_token;
};

export const createPaypalOrder = async (
  total: number,
  currency: string = "USD",
) => {
  const token = await generateAccessToken();
  const payload = {
    intent: "CAPTURE",
    purchase_units: [
      {
        amount: {
          currency_code: currency,
          value: total.toString(),
        },
      },
    ],
    payment_source: {
      paypal: {
        experience_context: {
          return_url: `${config.stripe.frontendUrl}/payment-success`,
          cancel_url: `${config.stripe.frontendUrl}/payment-cancel`,
          user_action: "PAY_NOW",
        },
      },
    },
  };

  const response = await axios.post(
    `${getBaseUrl()}/v2/checkout/orders`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  return response.data;
};

export const capturePaypalOrder = async (orderId: string) => {
  const token = await generateAccessToken();

  const response = await axios.post(
    `${getBaseUrl()}/v2/checkout/orders/${orderId}/capture`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    },
  );

  return response.data;
};
