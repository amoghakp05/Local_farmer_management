import { Type, type FunctionDeclaration } from "@google/genai";
import { getAllListings, getListings, getListingById } from "@/lib/data/listings-repository";
import { getAllFarmers } from "@/lib/data/farmers-repository";
import { MARKETS_DATA } from "@/app/api/markets/route";
import { findKnowledge, KNOWLEDGE_TOPICS } from "./knowledge";

export const AI_TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "searchListings",
    description:
      "Search active crop listings uploaded by farmers on KhetBazaar. All data returned is public. Farmer phone numbers are protected and masked.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        crop: {
          type: Type.STRING,
          description: "Crop name in English or Kannada (e.g., 'Tomato', 'ಟೊಮೆಟೊ', 'Onion', 'Rice').",
        },
        district: {
          type: Type.STRING,
          description: "District in Karnataka (e.g., 'Kolar', 'Bengaluru', 'Dharwad', 'Mandya').",
        },
        isOrganic: {
          type: Type.BOOLEAN,
          description: "Filter for organically cultivated produce.",
        },
        qualityGrade: {
          type: Type.STRING,
          description: "Quality grade standard: 'A+', 'A', or 'B'.",
        },
        minPrice: {
          type: Type.NUMBER,
          description: "Minimum price per unit in INR.",
        },
        maxPrice: {
          type: Type.NUMBER,
          description: "Maximum price per unit in INR.",
        },
      },
    },
  },
  {
    name: "getListing",
    description: "Get full public details of a specific crop listing by its unique listing ID.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: {
          type: Type.STRING,
          description: "The unique ID of the listing.",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "getMarkets",
    description: "Retrieve official APMC market yards and Rythu Bazaars across Karnataka districts.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        district: {
          type: Type.STRING,
          description: "Optional district filter (e.g. 'Kolar', 'Dharwad', 'Mandya', 'Haveri').",
        },
      },
    },
  },
  {
    name: "getMandiPrice",
    description: "Get current or benchmark mandi prices for a crop in a particular market or district.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        crop: {
          type: Type.STRING,
          description: "Name of the crop (e.g., 'Tomato', 'Chilli', 'Red Gram', 'Onion').",
        },
        market: {
          type: Type.STRING,
          description: "Optional market or district name (e.g., 'Kolar', 'Byadgi', 'Yeshwanthpur').",
        },
      },
      required: ["crop"],
    },
  },
  {
    name: "getFarmersPublic",
    description: "Discover verified local farmers and their primary crops. Phone numbers are strictly masked.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        district: {
          type: Type.STRING,
          description: "District in Karnataka to filter farmers.",
        },
        isOrganic: {
          type: Type.BOOLEAN,
          description: "Filter only organic certified farmers.",
        },
        crop: {
          type: Type.STRING,
          description: "Primary crop grown by the farmer.",
        },
      },
    },
  },
  {
    name: "siteHelp",
    description: "Look up verified KhetBazaar site rules, how to list crops, quality grading standards (A+/A/B), phone privacy policies, or offline features.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description: "Topic of help: 'listing', 'grades', 'phone_privacy', 'offline', 'languages', or 'about'.",
        },
      },
      required: ["topic"],
    },
  },
];

/**
 * Executes a tool called by the Gemini model.
 * Guarantees zero sensitive private data exposure (phone numbers are masked or omitted).
 */
export async function executeAiTool(
  name: string,
  args: Record<string, unknown> = {}
): Promise<Record<string, unknown>> {
  switch (name) {
    case "searchListings": {
      const filters = {
        crop: typeof args.crop === "string" ? args.crop : undefined,
        district: typeof args.district === "string" ? args.district : undefined,
        isOrganic: typeof args.isOrganic === "boolean" ? args.isOrganic : undefined,
        qualityGrade: typeof args.qualityGrade === "string" ? args.qualityGrade : undefined,
        minPrice: typeof args.minPrice === "number" ? args.minPrice : undefined,
        maxPrice: typeof args.maxPrice === "number" ? args.maxPrice : undefined,
      };

      const rawListings = getListings(filters);

      if (!rawListings || rawListings.length === 0) {
        return {
          total: 0,
          listings: [],
          message:
            "No active crop listings match these criteria in KhetBazaar yet. Real farmers publish their harvests directly. You can invite or guide farmers to click 'Add Crop'.",
        };
      }

      // Sanitize: never include unmasked phone numbers
      const sanitized = rawListings.slice(0, 5).map((l) => ({
        id: l.id,
        title: l.title,
        cropName: l.cropName,
        cropNameKn: l.cropNameKn,
        district: l.district,
        farmVillage: l.farmVillage,
        marketName: l.marketName,
        pricePerUnit: l.pricePerUnit,
        unit: l.unit,
        availableQuantity: l.availableQuantity,
        qualityGrade: l.qualityGrade,
        isOrganic: l.isOrganic,
        farmerName: l.farmerName,
        farmerPhoneMasked: l.farmerPhoneMasked,
        description: l.description,
      }));

      return {
        total: rawListings.length,
        showing: sanitized.length,
        listings: sanitized,
      };
    }

    case "getListing": {
      const id = String(args.id || "");
      const listing = getListingById(id);

      if (!listing) {
        return {
          found: false,
          message: `Listing with ID '${id}' was not found in KhetBazaar.`,
        };
      }

      return {
        found: true,
        listing: {
          id: listing.id,
          title: listing.title,
          cropName: listing.cropName,
          cropNameKn: listing.cropNameKn,
          district: listing.district,
          farmVillage: listing.farmVillage,
          marketName: listing.marketName,
          pricePerUnit: listing.pricePerUnit,
          unit: listing.unit,
          availableQuantity: listing.availableQuantity,
          qualityGrade: listing.qualityGrade,
          isOrganic: listing.isOrganic,
          farmerName: listing.farmerName,
          farmerPhoneMasked: listing.farmerPhoneMasked,
          description: listing.description,
          harvestDate: listing.harvestDate,
        },
      };
    }

    case "getMarkets": {
      const district = typeof args.district === "string" ? args.district.toLowerCase() : "";
      const matches = MARKETS_DATA.filter((m) =>
        district ? m.district.toLowerCase().includes(district) : true
      );

      return {
        count: matches.length,
        markets: matches.map((m) => ({
          name: m.name,
          nameKn: m.nameKn,
          district: m.district,
          type: m.type,
          operatingHours: m.operatingHours,
          contactPhone: m.contactPhone,
        })),
      };
    }

    case "getMandiPrice": {
      const crop = String(args.crop || "").toLowerCase();
      const marketFilter = typeof args.market === "string" ? args.market.toLowerCase() : "";

      const all = getAllListings();
      const matched = all.filter((l) => {
        const matchesCrop =
          l.cropName.toLowerCase().includes(crop) || l.cropNameKn.includes(crop);
        const matchesMarket =
          !marketFilter ||
          l.marketName.toLowerCase().includes(marketFilter) ||
          l.district.toLowerCase().includes(marketFilter);
        return matchesCrop && matchesMarket;
      });

      if (matched.length === 0) {
        return {
          hasData: false,
          crop,
          message:
            "No recorded mandi price benchmark found yet in KhetBazaar for this crop. KhetBazaar operates with zero synthetic data; prices appear as verified farmers create listings or log trades.",
        };
      }

      const prices = matched.map((l) => l.pricePerUnit);
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);

      return {
        hasData: true,
        crop,
        sampleCount: matched.length,
        minPrice: min,
        maxPrice: max,
        averagePrice: avg,
        unit: matched[0].unit,
      };
    }

    case "getFarmersPublic": {
      const allFarmers = getAllFarmers();
      const district = typeof args.district === "string" ? args.district.toLowerCase() : "";
      const isOrganic = typeof args.isOrganic === "boolean" ? args.isOrganic : undefined;
      const crop = typeof args.crop === "string" ? args.crop.toLowerCase() : "";

      const filtered = allFarmers.filter((f) => {
        if (district && !f.district.toLowerCase().includes(district)) return false;
        if (isOrganic !== undefined && f.isOrganic !== isOrganic) return false;
        if (crop && !f.primaryCrops.some((c) => c.toLowerCase().includes(crop))) return false;
        return true;
      });

      if (!filtered.length) {
        return {
          total: 0,
          farmers: [],
          message:
            "No registered farmers found matching this criteria yet. Farmers can register through the registration page or by listing a crop.",
        };
      }

      // Sanitize: NEVER include unmasked f.phone!
      const sanitized = filtered.slice(0, 5).map((f) => ({
        id: f.id,
        name: f.name,
        nameKn: f.nameKn,
        village: f.village,
        district: f.district,
        acres: f.acres,
        experience: f.experience,
        isOrganic: f.isOrganic,
        certifications: f.certifications,
        primaryCrops: f.primaryCrops,
        trustScore: f.trustScore,
        totalDeals: f.totalDeals,
        phoneMasked: f.phoneMasked,
      }));

      return {
        total: filtered.length,
        showing: sanitized.length,
        farmers: sanitized,
      };
    }

    case "siteHelp": {
      const topic = String(args.topic || "");
      const result = findKnowledge(topic, "en");

      if (result) {
        return { topic, guidance: result };
      }

      // Return a digest of all topics if specific topic was not matched
      const digest = KNOWLEDGE_TOPICS.map((t) => ({
        id: t.id,
        title: t.title.en,
        summary: t.content.en.slice(0, 160) + "...",
      }));

      return {
        topic,
        availableTopics: digest,
      };
    }

    default:
      return { error: `Unknown tool '${name}'` };
  }
}
