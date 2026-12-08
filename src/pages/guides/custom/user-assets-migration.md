# REST API for User Assets Migration

Adobe provides a REST API for assets migration in the Guest -> Logged-in flow. This API replaces [`migrateAssets()`](../../v4/sdk/src/workflows/3p/module-workflow/classes/module-workflow.md#migrateassets).

An access token is required to authenticate requests to this API. The token should be obtained through Adobe's IMS authentication passing your client credentials:

- Client ID
- Client Secret
- scope: `ee.express_api, openid, AdobeID`

```bash
curl -X POST 'https://ims-na1.adobelogin.com/ims/token/v3' \
     -H 'Content-Type: application/x-www-form-urlencoded'  \
     -d 'grant_type=client_credentials&client_id=<CLIENT_ID>&client_secret=<CLIENT_SECRET>&scope=ee.express_api, openid, AdobeID'
```

The returned response will contain the access token, which should be included in the `Authorization` header of subsequent API requests. The response typically looks like this:

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsIn...",
  "token_type": "bearer",
  "expires_in": 86399
}
```

The new API follows the same idea as the previous `assetsMigration()` function, but it uses standard REST conventions; you need to pass:

- the access token in the `Authorization` header
- your `clientId`
- your `orgId`
- the Guest IDPA
- the Logged-in IDPA
- the URN of the asset(s) to be migrated

An example call could be:

```bash
curl --request POST \
  --url https://express-api.adobe.io/v1/migrate-guest-assets \
  --header 'Authorization: Bearer <ACCESS_TOKEN>' \
  --header 'Content-Type: application/json' \
  --header 'x-api-key: <CLIENT_ID>' \
  --data '{
    "guestAssertion": "<GUEST_IDPA>",
    "userAssertion":  "<USER_IDPA>",
	  "orgId": "<ORG_ID>",
    "assetIds": [
	  <DOC_URN_1>,
	  <DOC_URN_2>
    ]
  }'
```

The response from this API will include the status of the migration for each asset. A successful response might look like this:

```json
{
  "results": [
    {
      "sourceAssetId": "urn:aaid:sc:DEU1:a4167ed9-65f9-5294-ad66-d3388971a06e",
      "targetAssetId": "urn:aaid:sc:US:bff6f8b1-d8e8-5554-ad2a-e17ffab406ac",
      "status": "succeeded",
      "httpStatus": 200
    }
  ]
}
```
