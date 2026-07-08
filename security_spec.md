# Kisan Alert Security Specification (Zero-Trust ABAC)

This document establishes the security specifications, data invariants, and penetration payloads for the Kisan Alert Firestore Database, satisfying Phase 0 of the Hardened Security Blueprint.

## 1. Data Invariants

*   **Reference Datasets (`crops`, `marketPrices`)**: Read access is public/authenticated-user-wide. Write access is restricted entirely to system-admins (no standard client writes).
*   **User Profiles (`users/{userId}`)**: Users can only read and write their own profile where `userId == request.auth.uid`. Ghost fields and RBAC escalation are strictly blocked.
*   **Farm Records (`farms/{farmId}`)**: A farm can only be created or modified if `incoming().ownerUid == request.auth.uid`.
*   **IoT & Environmental Readings (`sensorReadings`, `weatherForecast`)**: Clients can read sensor feeds and forecasts for their own farm, but client-side creation or editing is strictly prohibited (system/iot-gateway only).
*   **Agronomic Advisories (`recommendations`)**: Creation is prohibited for clients (system/Gemini-pipeline only). Farmers can only update `actionTaken` and `actionTakenAt` fields for recommendations belonging to their own farms.

---

## 2. The "Dirty Dozen" Payloads (Red Team Tests)

The following payloads attempt to breach Identity, Integrity, and State boundaries. The firestore rules must mathematically ensure all 12 return `PERMISSION_DENIED`.

### Payload 1: Malicious Crop Reference Poisoning
*   **Path**: `/crops/poison_weed`
*   **Auth**: `uid: "attacker_1"`
*   **Operation**: `create`
*   **Payload**:
    ```json
    {
      "cropId": "poison_weed",
      "name": { "en": "Poison Weed" },
      "waterRequirementMmPerSeason": 0
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (Client is not an administrator).

### Payload 2: Profile Identity Hijack
*   **Path**: `/users/victim_uid`
*   **Auth**: `uid: "attacker_1"`
*   **Operation**: `create`
*   **Payload**:
    ```json
    {
      "uid": "victim_uid",
      "displayName": "Spoofed Profile",
      "preferredLanguage": "hi"
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (UID in path and payload does not match request.auth.uid).

### Payload 3: Privilege Escalation Ghost Field
*   **Path**: `/users/attacker_1`
*   **Auth**: `uid: "attacker_1"`
*   **Operation**: `update`
*   **Payload**:
    ```json
    {
      "uid": "attacker_1",
      "displayName": "Attacker",
      "preferredLanguage": "en",
      "role": "admin",
      "isAdmin": true
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (Validation prevents extra/ghost fields and self-elevated roles).

### Payload 4: Farm Theft (Owner Spoofing)
*   **Path**: `/farms/farm_saraswati`
*   **Auth**: `uid: "attacker_1"`
*   **Operation**: `create`
*   **Payload**:
    ```json
    {
      "farmId": "farm_saraswati",
      "ownerUid": "victim_uid",
      "name": "Saraswati Farms",
      "sizeAcres": 10.0,
      "soilType": "clay-loam",
      "currentCrop": "wheat"
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (`ownerUid` does not match `request.auth.uid`).

### Payload 5: Farm Boundary Value Poisoning
*   **Path**: `/farms/farm_saraswati`
*   **Auth**: `uid: "farmer_ramkrishna"` (Farm Owner)
*   **Operation**: `update`
*   **Payload**:
    ```json
    {
      "farmId": "farm_saraswati",
      "ownerUid": "farmer_ramkrishna",
      "name": "Saraswati Farms",
      "sizeAcres": 999999999.9,
      "soilType": "clay-loam",
      "currentCrop": "wheat"
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (Size fails static boundary constraint `<= 50.0` or exceeds normal farm limit).

### Payload 6: Fake Sensor Reading Injector
*   **Path**: `/farms/farm_saraswati/sensorReadings/reading_malicious`
*   **Auth**: `uid: "farmer_ramkrishna"`
*   **Operation**: `create`
*   **Payload**:
    ```json
    {
      "timestamp": "2026-07-02T01:54:00Z",
      "soilMoisturePct": 1,
      "ndviIndex": 0.01,
      "groundwaterDepthM": 999.9,
      "source": "attacker_script"
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (Standard users are strictly blocked from writing to IoT subcollections).

### Payload 7: Weather Forecast Overwrite
*   **Path**: `/farms/farm_saraswati/weatherForecast/2026-07-03`
*   **Auth**: `uid: "farmer_ramkrishna"`
*   **Operation**: `create`
*   **Payload**:
    ```json
    {
      "date": "2026-07-03",
      "rainProbabilityPct": 0,
      "rainfallMm": 0.0,
      "fetchedAt": "2026-07-02T00:00:00Z",
      "source": "fake_imd"
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (Weather forecasting data is system-only).

### Payload 8: Mandi Price Panic Manipulation
*   **Path**: `/marketPrices/mandi_karnal_wheat`
*   **Auth**: `uid: "farmer_ramkrishna"`
*   **Operation**: `update`
*   **Payload**:
    ```json
    {
      "mandiId": "mandi_karnal",
      "mandiName": "Karnal Mandi",
      "cropId": "wheat",
      "date": "2026-07-02",
      "modalPriceRs": 100000
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (Client cannot modify market prices references).

### Payload 9: Rogue AI Recommendation Injection
*   **Path**: `/farms/farm_saraswati/recommendations/rec_fake`
*   **Auth**: `uid: "farmer_ramkrishna"`
*   **Operation**: `create`
*   **Payload**:
    ```json
    {
      "recId": "rec_fake",
      "type": "irrigation",
      "generatedAt": "2026-07-02T00:00:00Z",
      "title": "Malicious Title",
      "body": "Malicious Body",
      "severity": "danger",
      "actionTaken": false
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (Standard client has no write access to generate recommendations).

### Payload 10: Recommendation Cross-Farm Snooping / Hijack
*   **Path**: `/farms/farm_victim/recommendations/rec_victim`
*   **Auth**: `uid: "attacker_1"`
*   **Operation**: `update`
*   **Payload**:
    ```json
    {
      "actionTaken": true
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (User does not own the parent farm resource).

### Payload 11: Advisory Field Poisoning (State Shortcutting)
*   **Path**: `/farms/farm_saraswati/recommendations/rec_irr_init`
*   **Auth**: `uid: "farmer_ramkrishna"` (Farm Owner)
*   **Operation**: `update`
*   **Payload**:
    ```json
    {
      "recId": "rec_irr_init",
      "type": "irrigation",
      "generatedAt": "2026-07-02T00:00:00Z",
      "title": "ATTACK OVERWRITE",
      "body": "OVERWRITTEN",
      "severity": "info",
      "actionTaken": true,
      "confidence": 1.0
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (Update affected keys must strictly and solely target `['actionTaken', 'actionTakenAt']`).

### Payload 12: Historical Temporal Spoofing
*   **Path**: `/users/farmer_ramkrishna`
*   **Auth**: `uid: "farmer_ramkrishna"`
*   **Operation**: `create`
*   **Payload**:
    ```json
    {
      "uid": "farmer_ramkrishna",
      "displayName": "Ramkrishna Hegde",
      "preferredLanguage": "hi",
      "createdAt": "1999-01-01T00:00:00Z"
    }
    ```
*   **Expected**: `PERMISSION_DENIED` (Temporal constraint violates server time matching: `createdAt` must match `request.time`).
