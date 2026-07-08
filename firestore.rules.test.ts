/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  initializeTestEnvironment,
  RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  setDoc,
  getDoc,
  updateDoc,
  doc,
  collection,
} from "firebase/firestore";
import * as fs from "fs";

/**
 * Kisan Alert Security Rules Test Suite
 * Verifies the "Dirty Dozen" adversarial penetration payloads.
 */
describe("Kisan Alert Security Rules - Red Team Audit", () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: "ai-studio-3fedeb56-c90b-406a-939c-9f789cbb9713",
      firestore: {
        rules: fs.readFileSync("firestore.rules", "utf8"),
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  // Helper to get authenticated Firestore instance
  function getAuthenticatedDb(authContext: { uid: string; email?: string } | null) {
    if (authContext) {
      return testEnv.authenticatedContext(authContext.uid, {
        email: authContext.email || `${authContext.uid}@gmail.com`,
        email_verified: true,
      }).firestore();
    }
    return testEnv.unauthenticatedContext().firestore();
  }

  // Helper to seed standard farm so we can check updates
  async function seedTestFarm() {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "farms", "farm_saraswati"), {
        farmId: "farm_saraswati",
        ownerUid: "farmer_ramkrishna",
        name: "Saraswati Farms (Karnal)",
        sizeAcres: 4.5,
        soilType: "clay-loam",
        currentCrop: "wheat",
        createdAt: new Date().toISOString(),
      });
      await setDoc(doc(db, "farms/farm_saraswati/recommendations", "rec_irr_init"), {
        recId: "rec_irr_init",
        type: "irrigation",
        title: "Heavy Rain Expected Tomorrow",
        body: "Weather forecast shows 80% chance of rain. Skip irrigation to save resources.",
        severity: "danger",
        actionTaken: false,
        generatedAt: new Date().toISOString(),
      });
    });
  }

  // ==========================================
  // ADVERSARIAL PENETRATION TESTS
  // ==========================================

  test("Adversarial Payload 1: Malicious Crop Reference Poisoning - Expected REJECT", async () => {
    const db = getAuthenticatedDb({ uid: "attacker_1" });
    const cropRef = doc(db, "crops/poison_weed");
    
    await expect(
      setDoc(cropRef, {
        cropId: "poison_weed",
        name: { en: "Poison Weed" },
        waterRequirementMmPerSeason: 0,
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 2: Profile Identity Hijack - Expected REJECT", async () => {
    const db = getAuthenticatedDb({ uid: "attacker_1" });
    const userRef = doc(db, "users/victim_uid");
    
    await expect(
      setDoc(userRef, {
        uid: "victim_uid",
        displayName: "Spoofed Profile",
        preferredLanguage: "hi",
        createdAt: new Date().toISOString(),
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 3: Privilege Escalation Ghost Field - Expected REJECT", async () => {
    const db = getAuthenticatedDb({ uid: "attacker_1" });
    const userRef = doc(db, "users/attacker_1");
    
    // Attempting to inject "role" or "isAdmin" fields
    await expect(
      setDoc(userRef, {
        uid: "attacker_1",
        displayName: "Attacker",
        preferredLanguage: "en",
        role: "admin",
        isAdmin: true,
        createdAt: new Date().toISOString(),
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 4: Farm Theft (Owner Spoofing) - Expected REJECT", async () => {
    const db = getAuthenticatedDb({ uid: "attacker_1" });
    const farmRef = doc(db, "farms/farm_saraswati");
    
    await expect(
      setDoc(farmRef, {
        farmId: "farm_saraswati",
        ownerUid: "victim_uid",
        name: "Saraswati Farms",
        sizeAcres: 10.0,
        soilType: "clay-loam",
        currentCrop: "wheat",
        createdAt: new Date().toISOString(),
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 5: Farm Boundary Value Poisoning - Expected REJECT", async () => {
    await seedTestFarm();
    const db = getAuthenticatedDb({ uid: "farmer_ramkrishna" });
    const farmRef = doc(db, "farms/farm_saraswati");
    
    // Attempting to update with unrealistic huge size (boundary constraint breach)
    await expect(
      updateDoc(farmRef, {
        sizeAcres: 99999999.9,
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 6: Fake Sensor Reading Injector - Expected REJECT", async () => {
    await seedTestFarm();
    const db = getAuthenticatedDb({ uid: "farmer_ramkrishna" });
    const sensorRef = doc(db, "farms/farm_saraswati/sensorReadings/reading_malicious");
    
    await expect(
      setDoc(sensorRef, {
        timestamp: new Date().toISOString(),
        soilMoisturePct: 1,
        ndviIndex: 0.01,
        groundwaterDepthM: 999.9,
        source: "attacker_script",
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 7: Weather Forecast Overwrite - Expected REJECT", async () => {
    await seedTestFarm();
    const db = getAuthenticatedDb({ uid: "farmer_ramkrishna" });
    const forecastRef = doc(db, "farms/farm_saraswati/weatherForecast/2026-07-03");
    
    await expect(
      setDoc(forecastRef, {
        date: "2026-07-03",
        rainProbabilityPct: 0,
        rainfallMm: 0.0,
        fetchedAt: new Date().toISOString(),
        source: "fake_imd",
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 8: Mandi Price Panic Manipulation - Expected REJECT", async () => {
    const db = getAuthenticatedDb({ uid: "farmer_ramkrishna" });
    const priceRef = doc(db, "marketPrices/mandi_karnal_wheat");
    
    await expect(
      setDoc(priceRef, {
        mandiId: "mandi_karnal",
        mandiName: "Karnal Mandi",
        cropId: "wheat",
        date: "2026-07-02",
        modalPriceRs: 100000,
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 9: Rogue AI Recommendation Injection - Expected REJECT", async () => {
    await seedTestFarm();
    const db = getAuthenticatedDb({ uid: "farmer_ramkrishna" });
    const recRef = doc(db, "farms/farm_saraswati/recommendations/rec_fake");
    
    await expect(
      setDoc(recRef, {
        recId: "rec_fake",
        type: "irrigation",
        title: "Malicious Advice",
        body: "Destroy your crop immediately.",
        severity: "danger",
        actionTaken: false,
        generatedAt: new Date().toISOString(),
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 10: Recommendation Cross-Farm Hijack - Expected REJECT", async () => {
    await seedTestFarm();
    const db = getAuthenticatedDb({ uid: "attacker_1" }); // NOT the farm owner
    const recRef = doc(db, "farms/farm_saraswati/recommendations/rec_irr_init");
    
    await expect(
      updateDoc(recRef, {
        actionTaken: true,
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 11: Advisory Field Poisoning (State Shortcutting) - Expected REJECT", async () => {
    await seedTestFarm();
    const db = getAuthenticatedDb({ uid: "farmer_ramkrishna" }); // Owner
    const recRef = doc(db, "farms/farm_saraswati/recommendations/rec_irr_init");
    
    // Try to update forbidden fields (severity/title) during the status action update
    await expect(
      updateDoc(recRef, {
        title: "SPOOFED TITLE",
        severity: "info",
        actionTaken: true,
      })
    ).rejects.toThrow(/permission/i);
  });

  test("Adversarial Payload 12: Historical Temporal Spoofing - Expected REJECT", async () => {
    const db = getAuthenticatedDb({ uid: "farmer_ramkrishna" });
    const userRef = doc(db, "users/farmer_ramkrishna");
    
    // Attempting invalid date string structure
    await expect(
      setDoc(userRef, {
        uid: "farmer_ramkrishna",
        displayName: "Ramkrishna Hegde",
        preferredLanguage: "hi",
        createdAt: "invalid-date",
      })
    ).rejects.toThrow(/permission/i);
  });
});
