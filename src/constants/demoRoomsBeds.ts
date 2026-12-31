import type { Bed, BedStatus, Floor, Room, RoomType } from "@/types";

/**
 * STAGE 6 DEMO STRUCTURE — SINGLE SOURCE OF TRUTH.
 * Deterministically builds real Floor[], Room[], and Bed[] arrays linked directly
 * to Stage 5 INITIAL_DEMO_PROPERTIES IDs so Customer, Property, Floor, Room, and
 * Bed statistics are ALWAYS computed from the exact same live records.
 *
 * Tenant assignments remain empty/demo-only until Stage 7 (Tenants & Bulk Import).
 */

interface RoomSpec {
  number: string;
  type: RoomType;
  capacity: number;
  statuses: readonly BedStatus[];
  roomStatus?: Room["status"];
}

interface FloorSpec {
  name: string;
  floorNumber: number;
  rooms: readonly RoomSpec[];
}

const FLOOR_NAMES = [
  "Ground Floor",
  "First Floor",
  "Second Floor",
  "Third Floor",
  "Fourth Floor",
] as const;

const BED_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

const PROPERTY_SPECS: Record<string, readonly FloorSpec[]> = {
  "PROP-201": [
    {
      name: "Ground Floor",
      floorNumber: 0,
      rooms: [
        { number: "001", type: "double_sharing", capacity: 2, statuses: ["occupied", "occupied"] },
        { number: "002", type: "double_sharing", capacity: 2, statuses: ["occupied", "available"] },
      ],
    },
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "101", type: "four_sharing", capacity: 4, statuses: ["occupied", "available", "reserved", "maintenance"] },
        { number: "102", type: "double_sharing", capacity: 2, statuses: ["occupied", "occupied"] },
        { number: "103", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "available"] },
      ],
    },
    {
      name: "Second Floor",
      floorNumber: 2,
      rooms: [
        { number: "201", type: "single_sharing", capacity: 1, statuses: ["occupied"] },
        { number: "202", type: "double_sharing", capacity: 2, statuses: ["available", "reserved"] },
      ],
    },
  ],
  "PROP-202": [
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "101", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "available"] },
        { number: "102", type: "double_sharing", capacity: 2, statuses: ["occupied", "occupied"] },
      ],
    },
    {
      name: "Second Floor",
      floorNumber: 2,
      rooms: [
        { number: "201", type: "four_sharing", capacity: 4, statuses: ["occupied", "occupied", "occupied", "reserved"] },
        { number: "202", type: "double_sharing", capacity: 2, statuses: ["occupied", "maintenance"], roomStatus: "maintenance" },
      ],
    },
  ],
  "PROP-203": [
    {
      name: "Ground Floor",
      floorNumber: 0,
      rooms: [
        { number: "G-01", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "available"] },
        { number: "G-02", type: "double_sharing", capacity: 2, statuses: ["occupied", "available"] },
      ],
    },
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "101", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "occupied"] },
      ],
    },
  ],
  "PROP-204": [
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "101", type: "double_sharing", capacity: 2, statuses: ["occupied", "occupied"] },
        { number: "102", type: "triple_sharing", capacity: 3, statuses: ["occupied", "available", "reserved"] },
      ],
    },
    {
      name: "Second Floor",
      floorNumber: 2,
      rooms: [
        { number: "201", type: "single_sharing", capacity: 1, statuses: ["occupied"] },
        { number: "202", type: "double_sharing", capacity: 2, statuses: ["occupied", "available"] },
      ],
    },
  ],
  "PROP-205": [
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "101", type: "double_sharing", capacity: 2, statuses: ["occupied", "occupied"] },
        { number: "102", type: "four_sharing", capacity: 4, statuses: ["occupied", "occupied", "available", "available"] },
      ],
    },
    {
      name: "Second Floor",
      floorNumber: 2,
      rooms: [
        { number: "201", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "reserved"] },
      ],
    },
  ],
  "PROP-206": [
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "101", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "available"] },
        { number: "102", type: "double_sharing", capacity: 2, statuses: ["occupied", "inactive"] },
      ],
    },
  ],
  "PROP-207": [
    {
      name: "Ground Floor",
      floorNumber: 0,
      rooms: [
        { number: "001", type: "four_sharing", capacity: 4, statuses: ["available", "available", "maintenance", "maintenance"], roomStatus: "maintenance" },
      ],
    },
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [],
    },
  ],
  "PROP-208": [
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "101", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "occupied"] },
        { number: "102", type: "double_sharing", capacity: 2, statuses: ["occupied", "available"] },
      ],
    },
  ],
  "PROP-209": [
    {
      name: "Ground Floor",
      floorNumber: 0,
      rooms: [
        { number: "001", type: "double_sharing", capacity: 2, statuses: ["occupied", "inactive"], roomStatus: "inactive" },
      ],
    },
  ],
  "PROP-210": [
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "A-101", type: "double_sharing", capacity: 2, statuses: ["occupied", "occupied"] },
        { number: "A-102", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "available"] },
      ],
    },
  ],
  "PROP-211": [
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "B-101", type: "double_sharing", capacity: 2, statuses: ["occupied", "reserved"] },
        { number: "B-102", type: "double_sharing", capacity: 2, statuses: ["occupied", "available"] },
      ],
    },
  ],
  "PROP-212": [
    {
      name: "Ground Floor",
      floorNumber: 0,
      rooms: [
        { number: "101", type: "double_sharing", capacity: 2, statuses: ["occupied", "inactive"], roomStatus: "inactive" },
      ],
    },
  ],
  "PROP-213": [
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "101", type: "double_sharing", capacity: 2, statuses: ["occupied", "occupied"] },
        { number: "102", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "occupied"] },
      ],
    },
    {
      name: "Second Floor",
      floorNumber: 2,
      rooms: [
        { number: "201", type: "four_sharing", capacity: 4, statuses: ["occupied", "occupied", "available", "reserved"] },
      ],
    },
  ],
  "PROP-214": [
    {
      name: "First Floor",
      floorNumber: 1,
      rooms: [
        { number: "101", type: "triple_sharing", capacity: 3, statuses: ["occupied", "occupied", "available"] },
        { number: "102", type: "double_sharing", capacity: 2, statuses: ["occupied", "maintenance"] },
      ],
    },
  ],
  "PROP-215": [
    {
      name: "Ground Floor",
      floorNumber: 0,
      rooms: [
        { number: "001", type: "double_sharing", capacity: 2, statuses: ["available", "available"] },
      ],
    },
  ],
};

function buildInitialStructure(): {
  floors: Floor[];
  rooms: Room[];
  beds: Bed[];
} {
  const floors: Floor[] = [];
  const rooms: Room[] = [];
  const beds: Bed[] = [];

  let floorSeq = 301;
  let roomSeq = 401;
  let bedSeq = 501;

  for (const [propertyId, floorSpecs] of Object.entries(PROPERTY_SPECS)) {
    for (const floorSpec of floorSpecs) {
      const floorId = `FLR-${floorSeq++}`;
      floors.push({
        id: floorId,
        propertyId,
        name: floorSpec.name || FLOOR_NAMES[floorSpec.floorNumber] || `Floor ${floorSpec.floorNumber}`,
        floorNumber: floorSpec.floorNumber,
      });

      for (const roomSpec of floorSpec.rooms) {
        const roomId = `RM-${roomSeq++}`;
        rooms.push({
          id: roomId,
          propertyId,
          floorId,
          roomNumber: roomSpec.number,
          roomType: roomSpec.type,
          maxCapacity: roomSpec.capacity,
          description: "",
          status: roomSpec.roomStatus ?? "active",
          createdAt: "2026-01-15",
          updatedAt: "2026-03-10",
        });

        roomSpec.statuses.forEach((status, idx) => {
          const bedId = `BED-${bedSeq++}`;
          const letter = BED_LETTERS[idx] ?? String(idx + 1);
          const isOccupied = status === "occupied";
          beds.push({
            id: bedId,
            roomId,
            propertyId,
            floorId,
            label: `${roomSpec.number}-${letter}`,
            status,
            occupancy: {
              isOccupied,
              tenantId: null,
              tenantLabel: isOccupied
                ? "Assigned occupant (demo — tenant links in Stage 7)"
                : null,
              sinceDate: isOccupied ? "2026-01-20" : null,
            },
            hasHistory: isOccupied || status === "inactive",
            notes:
              status === "maintenance"
                ? "Scheduled repair pending inspection."
                : status === "reserved"
                  ? "Held for upcoming move-in."
                  : "",
            updatedAt: "2026-03-10",
          });
        });
      }
    }
  }

  return { floors, rooms, beds };
}

const initialStructure = buildInitialStructure();

export const INITIAL_DEMO_FLOORS: readonly Floor[] = initialStructure.floors;
export const INITIAL_DEMO_ROOMS: readonly Room[] = initialStructure.rooms;
export const INITIAL_DEMO_BEDS: readonly Bed[] = initialStructure.beds;
