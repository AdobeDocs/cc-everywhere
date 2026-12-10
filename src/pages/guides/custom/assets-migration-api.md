---
title: Asset Migration API
description: Synchronously copy guest-session assets into a signed-in user's Adobe storage using the Express Assets Migration REST API.
keywords:
  - Adobe Express Embed SDK
  - Assets Migration
  - Guest to Logged-in
  - REST API
  - migrate-guest-assets
  - B2B2C
robots: noindex, nofollow
---

# Asset Migration API

Adobe provides a server-side REST API to migrate assets created in a partner's guest session into the signed-in user's storage during the Guest-to-Logged-in flow.

This API replaces the client-side [`migrateAssets()`](../../v4/sdk/src/workflows/3p/module-workflow/classes/module-workflow.md#migrateassets) method, and works in a similar way: the operation is a **synchronous copy**, not a move. Guest originals remain intact, and the response returns one `sourceAssetId`-to-`targetAssetId` mapping for every requested asset.

| Item               | Contract                                               |
| ------------------ | ------------------------------------------------------ |
| Method and path    | `POST /v1/migrate-guest-assets`                        |
| Production URL     | `https://express-api.adobe.io/v1/migrate-guest-assets` |
| Content-Type       | `application/json`                                     |
| Request body limit | Default `150 KB`                                       |
| Batch size         | 1–64 asset IDs per request                             |

## Prerequisites and how it works

Before calling this endpoint, ensure you have:

- **An Adobe B2B2C partner assertion integration configured with Adobe IMS.** Your backend must be able to issue signed identity assertions (IDPAs) for both the guest session that owns the source assets and the signed-in user who will own the copied assets, together with your Adobe B2B2C organization ID.
- **Server-to-server Adobe IMS client credentials** (Client ID and Client Secret) authorized for the Express API (`ee.express_api` scope).

<InlineAlert slots="text" variant="warning" />

Call this API only from your backend. Never expose your Client Secret or IMS access token in browser code, and never log partner assertions or commit them to source control.

## 1. Obtain an Adobe IMS access token

Requests to `https://express-api.adobe.io` require an Adobe IMS access token in the `Authorization` header. Mint the token from your backend using the `client_credentials` grant with your Client ID, Client Secret, and the scope `ee.express_api, openid, AdobeID`.

<CodeBlock slots="heading, code" repeat="2" />

#### Request

```bash
curl --request POST 'https://ims-na1.adobelogin.com/ims/token/v3' \
  --header 'Content-Type: application/x-www-form-urlencoded' \
  --data-urlencode 'grant_type=client_credentials' \
  --data-urlencode 'client_id=<CLIENT_ID>' \
  --data-urlencode 'client_secret=<CLIENT_SECRET>' \
  --data-urlencode 'scope=ee.express_api, openid, AdobeID'
```

#### Response

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsIn...",
  "token_type": "bearer",
  "expires_in": 86399
}
```

Include the returned `access_token` in the `Authorization` header of your migration request.

## 2. Call the migration endpoint

Send a `POST` request to `https://express-api.adobe.io/v1/migrate-guest-assets` with the required headers and JSON body.

### Headers

| Header          | Value                   | Description                                                     |
| --------------- | ----------------------- | --------------------------------------------------------------- |
| `Authorization` | `Bearer <ACCESS_TOKEN>` | Required. Adobe IMS access token obtained in 1.                 |
| `x-api-key`     | `<CLIENT_ID>`           | Required. Your Adobe API Client ID.                             |
| `Content-Type`  | `application/json`      | Required. Missing or unsupported media types return HTTP `415`. |

### Request body

All four fields are required. Unknown fields are rejected with HTTP `422`.

| Field            | Type       | Constraints and meaning                                                                                                                                           |
| ---------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `guestAssertion` | `string`   | Non-empty partner-signed guest assertion (Guest IDPA) for the guest session that owns the source assets. Pass the raw assertion without a `Bearer` prefix.        |
| `userAssertion`  | `string`   | Non-empty partner-signed user assertion (Logged-in IDPA) for the signed-in user who will own the copied assets. Pass the raw assertion without a `Bearer` prefix. |
| `orgId`          | `string`   | Non-empty Adobe Organization ID used for both assertion exchanges.                                                                                                |
| `assetIds`       | `string[]` | 1–64 non-empty guest asset IDs (URNs). Duplicate IDs are not deduplicated.                                                                                        |

### Example request

Replace the placeholders below with values issued through your partner integration and the guest asset URNs to copy:

```bash
curl --request POST 'https://express-api.adobe.io/v1/migrate-guest-assets' \
  --header 'Authorization: Bearer <ACCESS_TOKEN>' \
  --header 'x-api-key: <CLIENT_ID>' \
  --header 'Content-Type: application/json' \
  --data '{
    "guestAssertion": "<PARTNER_GUEST_ASSERTION>",
    "userAssertion": "<PARTNER_LOGGED_IN_USER_ASSERTION>",
    "orgId": "<ADOBE_ORG_ID>",
    "assetIds": [
      "urn:aaid:sc:DEU1:a4167ed9-65f9-5294-ad66-d3388971a06e",
      "urn:aaid:sc:DEU1:78717bfd-366f-3a15-91e6-adf1ab8eea3c"
    ]
  }'
```

## Response format

The endpoint returns one of two JSON response shapes depending on when an outcome occurs:

- **Per-asset results (`{ "results": [...] }`)**: Returned once asset processing starts—including on partial failures (`207`) and non-2xx responses where every asset fails with the same status. Entries preserve the exact order of `assetIds` in the request.
- **Error envelope (`{ "error_code": "...", "message": "..." }`)**: Returned when request validation or setup (assertion exchange, storage provisioning, or destination-repository resolution) aborts the request **before any asset is copied**.

### Per-asset result fields

| Field                     | Type                        | Meaning                                                                                         |
| ------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------- |
| `results`                 | `array`                     | One entry for each requested asset ID, in request order.                                        |
| `results[].sourceAssetId` | `string`                    | The requested guest asset ID.                                                                   |
| `results[].targetAssetId` | `string` (optional)         | The new user-owned asset ID in `/cloud-content`; present only on success. Persist this mapping. |
| `results[].status`        | `"succeeded"` \| `"failed"` | Outcome for this asset.                                                                         |
| `results[].httpStatus`    | `integer`                   | `200` on success, or the mapped per-asset failure HTTP status otherwise.                        |
| `results[].error`         | `string` (optional)         | Failure reason; present only when `status` is `"failed"`. Do not branch logic on message text.  |

### Example responses

Note that HTTP `207` is returned both for partial success (some assets succeeded, some failed) and when every asset fails with _different_ HTTP statuses (for example, one `403` and one `404`).

<CodeBlock slots="heading, code" repeat="4"  />

#### 200 OK—All assets copied

```json
{
  "results": [
    {
      "sourceAssetId": "urn:aaid:sc:DEU1:a4167ed9-65f9-5294-ad66-d3388971a06e",
      "targetAssetId": "urn:aaid:sc:US:bff6f8b1-d8e8-5554-ad2a-e17ffab406ac",
      "status": "succeeded",
      "httpStatus": 200
    },
    {
      "sourceAssetId": "urn:aaid:sc:DEU1:78717bfd-366f-3a15-91e6-adf1ab8eea3c",
      "targetAssetId": "urn:aaid:sc:US:bb40a991-5b17-567b-991a-073654c9e94f",
      "status": "succeeded",
      "httpStatus": 200
    }
  ]
}
```

#### 207 Multi-Status—Partial success

```json
{
  "results": [
    {
      "sourceAssetId": "urn:aaid:sc:DEU1:a4167ed9-65f9-5294-ad66-d3388971a06e",
      "targetAssetId": "urn:aaid:sc:US:bff6f8b1-d8e8-5554-ad2a-e17ffab406ac",
      "status": "succeeded",
      "httpStatus": 200
    },
    {
      "sourceAssetId": "urn:aaid:sc:DEU1:78717bfd-366f-3a15-91e6-adf1ab8eea3c",
      "status": "failed",
      "httpStatus": 404,
      "error": "Asset not found"
    }
  ]
}
```

#### 403 Forbidden—Uniform per-asset failure

```json
{
  "results": [
    {
      "sourceAssetId": "urn:aaid:sc:DEU1:a4167ed9-65f9-5294-ad66-d3388971a06e",
      "status": "failed",
      "httpStatus": 403,
      "error": "Access denied"
    },
    {
      "sourceAssetId": "urn:aaid:sc:DEU1:78717bfd-366f-3a15-91e6-adf1ab8eea3c",
      "status": "failed",
      "httpStatus": 403,
      "error": "Access denied"
    }
  ]
}
```

#### 500 Internal Server Error—Setup failure before copying

```json
{
  "error_code": "runtime_error",
  "message": "Migration failed"
}
```

## HTTP status codes and error handling

When every requested asset fails with the **same** mapped HTTP status (for example, all `403` or all `404`), the HTTP response uses that status code and still returns `{ "results": [...] }`. Always check whether the response body contains `results` before treating a non-2xx response as a request-level error.

| Status | Meaning and response body                                                                                                                                                                                                                                                     |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `200`  | Every asset copied successfully. Body is `{ "results": [...] }`.                                                                                                                                                                                                              |
| `207`  | Some assets succeeded and some failed, or all assets failed with different statuses. Body is `{ "results": [...] }`.                                                                                                                                                          |
| `400`  | Missing/invalid request or upstream client error before copying (error envelope), or all asset copies failed with `400` (`results`).                                                                                                                                          |
| `401`  | Invalid/expired assertions or unauthorized upstream access (error envelope before copying, or `results` for uniform per-asset failures). The API gateway can also return `401` if the `Authorization` bearer token or `x-api-key` is missing, invalid, or expired.            |
| `403`  | Forbidden upstream access (error envelope before copying, or `results` for uniform per-asset failures).                                                                                                                                                                       |
| `404`  | Upstream resource not found or unavailable (error envelope before copying, or `results` for uniform per-asset failures).                                                                                                                                                      |
| `413`  | Request exceeds the body-size limit (default `150 KB`) or a gateway limit. The response body is not guaranteed to use the service's JSON error envelope.                                                                                                                      |
| `415`  | Missing or incorrect `Content-Type` header; send `application/json`. Returns a service error envelope.                                                                                                                                                                        |
| `422`  | Body schema validation failed before processing: missing/empty required fields, non-array or empty `assetIds`, more than 64 IDs, non-string IDs, or unknown fields. Returns an error envelope with `error_code: "validation_error"` and optional `validation_errors` objects. |
| `429`  | Upstream or gateway throttling (error envelope before copying, or `results` for uniform per-asset failures). When a `Retry-After` response header is present, wait that many seconds before retrying.                                                                         |
| `500`  | Internal or upstream failure (error envelope before copying, or `results` for uniform per-asset failures).                                                                                                                                                                    |
| `503`  | Service unavailable, or storage provisioning or asset copy timed out (error envelope before copying, or `results` for uniform per-asset failures).                                                                                                                            |

Error messages vary by failure—use the HTTP status code and `error_code` (or per-asset `status` and `httpStatus`) for programmatic handling rather than matching message text.

<InlineAlert slots="header, text" variant="warning" />

#### HTTP 422 Validation Errors

For HTTP `422` responses, `validation_errors` contains field validation objects (with `property`, `constraints`, and optional `children`), not plain strings; submitted request values may be included. Always redact `guestAssertion` and `userAssertion` before logging or storing diagnostic payloads.

## Copy behavior, timeouts, and retries

Keep the following operational characteristics in mind when integrating this endpoint into your backend:

- **Destination and naming:** Assets are copied and original names are preserved. Duplicate destination names are automatically renamed., while guest originals remain untouched.
- **No rollback on partial failure:** Successful copies remain in the user's storage even when other assets in the same batch fail. Persist every successful `sourceAssetId`-to-`targetAssetId` mapping as soon as you receive it.
- **Not idempotent:** There is no idempotency key and no server-side deduplication. Resubmitting already-succeeded asset IDs—or sending duplicate IDs within the same request—can create additional copies.
- **Retry only failed IDs:** Inspect `results` even on non-2xx responses. Retry only the failed `sourceAssetId` entries after resolving the underlying access, assertion, or transient service issue, and obtain fresh assertions when necessary.
- **Long-running synchronous requests:** Migration can take noticeable time, especially when a newly signed-in user requires first-time storage provisioning or when copying larger assets. Display progress in your UI and configure HTTP client and gateway timeouts appropriately.

<InlineAlert slots="text" variant="info" />

If your client or gateway times out without receiving a response, one or more copies may already have completed on the server. Reconcile destination assets before retrying the full batch to avoid creating duplicate copies.
