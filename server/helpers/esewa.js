const crypto = require("crypto");
const axios = require("axios");

// =====================================================
// ESEWA CONFIG
// =====================================================

const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY;

const ESEWA_PRODUCT_CODE =
  process.env.ESEWA_PRODUCT_CODE || "EPAYTEST";

const ESEWA_GATEWAY_URL =
  process.env.ESEWA_GATEWAY_URL ||
  "https://rc-epay.esewa.com.np/api/epay/main/v2/form";

const ESEWA_STATUS_CHECK_URL =
  process.env.ESEWA_STATUS_CHECK_URL ||
  "https://rc-epay.esewa.com.np/api/epay/transaction/status";

// =====================================================
// VALIDATE CONFIG
// =====================================================

if (!ESEWA_SECRET_KEY) {
  console.warn(
    "WARNING: ESEWA_SECRET_KEY is not configured"
  );
}

// =====================================================
// GENERATE SIGNATURE
// =====================================================

function generateSignature(message, secretKey) {
  if (!secretKey) {
    throw new Error(
      "ESEWA_SECRET_KEY is not configured"
    );
  }

  return crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("base64");
}

// =====================================================
// BUILD ESEWA PAYMENT
// =====================================================

function buildEsewaPayment({
  amount,
  taxAmount = 0,
  totalAmount = amount,
  transactionUuid,
  successUrl,
  failureUrl,
}) {
  const formattedAmount =
    Number(amount).toFixed(2);

  const formattedTaxAmount =
    Number(taxAmount).toFixed(2);

  const formattedTotalAmount =
    Number(totalAmount).toFixed(2);

  // These fields must match the signed message
  const signedFieldNames =
    "total_amount,transaction_uuid,product_code";

  const message =
    `total_amount=${formattedTotalAmount},` +
    `transaction_uuid=${transactionUuid},` +
    `product_code=${ESEWA_PRODUCT_CODE}`;

  const signature = generateSignature(
    message,
    ESEWA_SECRET_KEY
  );

  return {
    gatewayUrl: ESEWA_GATEWAY_URL,

    fields: {
      amount: formattedAmount,

      tax_amount: formattedTaxAmount,

      total_amount: formattedTotalAmount,

      transaction_uuid:
        transactionUuid,

      product_code:
        ESEWA_PRODUCT_CODE,

      product_service_charge: "0",

      product_delivery_charge: "0",

      success_url: successUrl,

      failure_url: failureUrl,

      signed_field_names:
        signedFieldNames,

      signature,
    },
  };
}

// =====================================================
// VERIFY ESEWA CALLBACK
// =====================================================

function verifyEsewaCallback(dataBase64) {
  if (!dataBase64) {
    throw new Error(
      "Missing eSewa callback data"
    );
  }

  let decoded;

  try {
    decoded = Buffer.from(
      dataBase64,
      "base64"
    ).toString("utf8");
  } catch (error) {
    throw new Error(
      "Invalid eSewa callback data"
    );
  }

  let payload;

  try {
    payload = JSON.parse(decoded);
  } catch (error) {
    throw new Error(
      "Invalid eSewa callback JSON"
    );
  }

  if (
    !payload.total_amount ||
    !payload.transaction_uuid ||
    !payload.product_code ||
    !payload.signature
  ) {
    throw new Error(
      "Incomplete eSewa callback data"
    );
  }

  const message =
    `total_amount=${payload.total_amount},` +
    `transaction_uuid=${payload.transaction_uuid},` +
    `product_code=${payload.product_code}`;

  const expectedSignature =
    generateSignature(
      message,
      ESEWA_SECRET_KEY
    );

  // Use timingSafeEqual for signature comparison
  const receivedBuffer =
    Buffer.from(payload.signature);

  const expectedBuffer =
    Buffer.from(expectedSignature);

  if (
    receivedBuffer.length !==
    expectedBuffer.length ||
    !crypto.timingSafeEqual(
      receivedBuffer,
      expectedBuffer
    )
  ) {
    throw new Error(
      "Invalid eSewa signature"
    );
  }

  return payload;
}

// =====================================================
// CHECK ESEWA PAYMENT STATUS
// =====================================================

async function checkEsewaStatus({
  transactionUuid,
  totalAmount,
}) {
  if (!transactionUuid) {
    throw new Error(
      "Transaction UUID is required"
    );
  }

  const amount =
    Number(totalAmount);

  if (
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    throw new Error(
      "Invalid eSewa amount"
    );
  }

  const response =
    await axios.get(
      ESEWA_STATUS_CHECK_URL,
      {
        params: {
          product_code:
            ESEWA_PRODUCT_CODE,

          total_amount:
            amount.toFixed(2),

          transaction_uuid:
            transactionUuid,
        },

        timeout: 10000,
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
};