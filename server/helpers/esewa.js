const crypto = require("crypto");
const axios = require("axios");

const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY;

const ESEWA_PRODUCT_CODE =
  process.env.ESEWA_PRODUCT_CODE || "EPAYTEST";

const ESEWA_GATEWAY_URL =
  process.env.ESEWA_GATEWAY_URL ||
  "https://rc-epay.esewa.com.np/api/epay/main/v2/form";

const ESEWA_STATUS_CHECK_URL =
  process.env.ESEWA_STATUS_CHECK_URL ||
  "https://rc-epay.esewa.com.np/api/epay/transaction/status";

const USD_TO_NPR_RATE =
  Number(process.env.USD_TO_NPR_RATE) || 152;

// =====================================================
// USD -> NPR
// =====================================================

function convertUsdToNpr(usdAmount) {
  const amount = Number(usdAmount);

  if (!Number.isFinite(amount)) {
    throw new Error("Invalid USD amount");
  }

  return (amount * USD_TO_NPR_RATE).toFixed(2);
}

// =====================================================
// Generate eSewa Signature
// =====================================================

function generateSignature(message, secretKey) {
  return crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("base64");
}

// =====================================================
// Build eSewa Payment
// =====================================================

function buildEsewaPayment({
  amount,
  taxAmount = 0,
  totalAmount,
  transactionUuid,
  successUrl,
  failureUrl,
}) {
  const signedFieldNames =
    "total_amount,transaction_uuid,product_code";

  const message =
    `total_amount=${totalAmount},` +
    `transaction_uuid=${transactionUuid},` +
    `product_code=${ESEWA_PRODUCT_CODE}`;

  const signature = generateSignature(
    message,
    ESEWA_SECRET_KEY
  );

  return {
    gatewayUrl: ESEWA_GATEWAY_URL,

    fields: {
      amount,
      tax_amount: taxAmount,
      total_amount: totalAmount,

      transaction_uuid: transactionUuid,

      product_code: ESEWA_PRODUCT_CODE,

      product_service_charge: 0,
      product_delivery_charge: 0,

      success_url: successUrl,
      failure_url: failureUrl,

      signed_field_names: signedFieldNames,
      signature,
    },
  };
}

// =====================================================
// Verify eSewa Callback
// =====================================================

function verifyEsewaCallback(dataBase64) {
  if (!dataBase64) {
    throw new Error("Missing eSewa callback data");
  }

  const decoded = Buffer.from(
    dataBase64,
    "base64"
  ).toString("utf8");

  const payload = JSON.parse(decoded);

  const message =
    `total_amount=${payload.total_amount},` +
    `transaction_uuid=${payload.transaction_uuid},` +
    `product_code=${payload.product_code}`;

  const expectedSignature = generateSignature(
    message,
    ESEWA_SECRET_KEY
  );

  if (expectedSignature !== payload.signature) {
    throw new Error(
      "eSewa signature mismatch - possible tampering"
    );
  }

  return payload;
}

// =====================================================
// Check Payment Status
// =====================================================

async function checkEsewaStatus({
  transactionUuid,
  totalAmount,
}) {
  const response = await axios.get(
    ESEWA_STATUS_CHECK_URL,
    {
      params: {
        product_code: ESEWA_PRODUCT_CODE,
        total_amount: totalAmount,
        transaction_uuid: transactionUuid,
      },

      timeout: 5000,
    }
  );

  return response.data;
}

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  buildEsewaPayment,
  verifyEsewaCallback,
  checkEsewaStatus,
  convertUsdToNpr,
};