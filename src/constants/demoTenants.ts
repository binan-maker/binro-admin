import { INITIAL_DEMO_PROPERTIES } from "./demoProperties";
import { INITIAL_DEMO_BEDS, INITIAL_DEMO_ROOMS } from "./demoRoomsBeds";
import type { Bed, Tenant } from "@/types";

/**
 * STAGE 7 DEMO TENANTS — SINGLE SOURCE OF TRUTH.
 * Builds realistic demo tenants anchored directly to occupied beds in INITIAL_DEMO_BEDS
 * so occupancy across Stage 4 (Customers), Stage 5 (Properties), Stage 6 (Rooms & Beds),
 * and Stage 7 (Tenants) is 100% consistent with zero duplicate records.
 */

const SAMPLE_NAMES = [
  "Siddharth Nair",
  "Aarav Patel",
  "Riya Deshmukh",
  "Kunal Verma",
  "Sneha Reddy",
  "Harshvardhan Rao",
  "Divya Iyer",
  "Aditya Kulkarni",
  "Nikhil Sharma",
  "Pooja Menon",
  "Tarun Gupta",
  "Ishita Joshi",
  "Varun Krishnan",
  "Anjali Sinha",
  "Pranav Joshi",
  "Megha Kapoor",
  "Saurabh Jain",
  "Kritika Bhatia",
  "Vivek Shetty",
  "Tanvi Malhotra",
  "Rahul Chatterjee",
  "Nandini Pillai",
  "Gaurav Mishra",
  "Shruti Agrawal",
] as const;

function buildInitialTenantsAndSyncBeds(): {
  tenants: Tenant[];
  syncedBeds: Bed[];
} {
  const tenants: Tenant[] = [];
  const propertyMap = new Map(INITIAL_DEMO_PROPERTIES.map((p) => [p.id, p]));
  const roomMap = new Map(INITIAL_DEMO_ROOMS.map((r) => [r.id, r]));

  let tenantSeq = 601;
  let nameIdx = 0;

  const syncedBeds = INITIAL_DEMO_BEDS.map((bed) => {
    if (bed.status !== "occupied") {
      return bed;
    }

    const prop = propertyMap.get(bed.propertyId);
    const room = roomMap.get(bed.roomId);
    if (!prop || !room) return bed;

    const id = `TEN-${tenantSeq++}`;
    const fullName = SAMPLE_NAMES[nameIdx % SAMPLE_NAMES.length];
    const uniqueSuffix = nameIdx + 1;
    nameIdx += 1;

    const phone = `98${String(40000000 + uniqueSuffix * 13721).slice(0, 8)}`;
    const isNotice = uniqueSuffix % 9 === 0;
    const rentBase =
      room.roomType === "single_sharing"
        ? 14500
        : room.roomType === "double_sharing"
          ? 9500
          : room.roomType === "triple_sharing"
            ? 7500
            : 6500;

    tenants.push({
      id,
      fullName,
      gender: prop.propertyType === "girls_pg" ? "female" : "male",
      idType: "Government ID (demo)",
      idReference: `REF-${1000 + uniqueSuffix}`,
      contact: {
        phone,
        altPhone: "",
        email: `${fullName.toLowerCase().replace(/\s+/g, ".")}${uniqueSuffix}@example.com`,
        emergencyContactName: "Family Contact (demo)",
        emergencyContactPhone: `99${String(30000000 + uniqueSuffix * 9421).slice(0, 8)}`,
        address: `${prop.address.city}, ${prop.address.state}`,
      },
      accommodation: {
        customerId: prop.customerId,
        propertyId: prop.id,
        floorId: bed.floorId,
        roomId: room.id,
        bedId: bed.id,
      },
      tenancy: {
        joiningDate: `2026-0${(uniqueSuffix % 3) + 1}-${String((uniqueSuffix % 24) + 1).padStart(2, "0")}`,
        expectedMoveOutDate: isNotice ? "2026-04-15" : null,
        actualMoveOutDate: null,
        monthlyRent: rentBase,
        securityDeposit: rentBase * 2,
        status: isNotice ? "notice_period" : "active",
      },
      history: [
        {
          id: `TH-${id}-1`,
          propertyId: prop.id,
          propertyName: prop.name,
          roomNumber: room.roomNumber,
          bedLabel: bed.label,
          moveInDate: `2026-0${(uniqueSuffix % 3) + 1}-${String((uniqueSuffix % 24) + 1).padStart(2, "0")}`,
          moveOutDate: null,
          status: isNotice ? "notice_period" : "active",
          note: "Initial demo assignment.",
        },
      ],
      adminNotes: isNotice ? "Notice period submitted (demo)." : "",
      createdAt: "2026-01-15",
      updatedAt: "2026-03-10",
    });

    return {
      ...bed,
      occupancy: {
        isOccupied: true,
        tenantId: id,
        tenantLabel: fullName,
        sinceDate: "2026-01-20",
      },
    };
  });

  // Add one upcoming & one historical moved-out sample record without blocking beds
  const firstProp = INITIAL_DEMO_PROPERTIES[0];
  const firstRoom = INITIAL_DEMO_ROOMS.find((r) => r.propertyId === firstProp.id);
  if (firstProp && firstRoom) {
    tenants.push({
      id: `TEN-${tenantSeq++}`,
      fullName: "Karan Malhotra",
      gender: "male",
      idType: "Government ID (demo)",
      idReference: "REF-2901",
      contact: {
        phone: "9845990123",
        altPhone: "",
        email: "karan.malhotra@example.com",
        emergencyContactName: "Parent Contact",
        emergencyContactPhone: "9845990100",
        address: "Mysuru, Karnataka",
      },
      accommodation: {
        customerId: firstProp.customerId,
        propertyId: firstProp.id,
        floorId: firstRoom.floorId,
        roomId: firstRoom.id,
        bedId: null,
      },
      tenancy: {
        joiningDate: "2026-04-01",
        expectedMoveOutDate: null,
        actualMoveOutDate: null,
        monthlyRent: 9500,
        securityDeposit: 19000,
        status: "upcoming",
      },
      history: [],
      adminNotes: "Upcoming move-in — bed to be assigned on arrival.",
      createdAt: "2026-03-12",
      updatedAt: "2026-03-12",
    });

    tenants.push({
      id: `TEN-${tenantSeq++}`,
      fullName: "Raghav Menon",
      gender: "male",
      idType: "Government ID (demo)",
      idReference: "REF-2902",
      contact: {
        phone: "9845880123",
        altPhone: "",
        email: "raghav.menon@example.com",
        emergencyContactName: "Sibling Contact",
        emergencyContactPhone: "9845880100",
        address: "Kochi, Kerala",
      },
      accommodation: {
        customerId: firstProp.customerId,
        propertyId: firstProp.id,
        floorId: firstRoom.floorId,
        roomId: firstRoom.id,
        bedId: null,
      },
      tenancy: {
        joiningDate: "2025-07-01",
        expectedMoveOutDate: "2026-02-28",
        actualMoveOutDate: "2026-02-28",
        monthlyRent: 9000,
        securityDeposit: 18000,
        status: "moved_out",
      },
      history: [
        {
          id: "TH-HIST-1",
          propertyId: firstProp.id,
          propertyName: firstProp.name,
          roomNumber: firstRoom.roomNumber,
          bedLabel: "001-A",
          moveInDate: "2025-07-01",
          moveOutDate: "2026-02-28",
          status: "moved_out",
          note: "Completed stay and released bed.",
        },
      ],
      adminNotes: "Historical demo tenancy retained after move-out.",
      createdAt: "2025-07-01",
      updatedAt: "2026-02-28",
    });
  }

  return { tenants, syncedBeds };
}

const synced = buildInitialTenantsAndSyncBeds();

export const INITIAL_DEMO_TENANTS: readonly Tenant[] = synced.tenants;
export const INITIAL_SYNCED_DEMO_BEDS: readonly Bed[] = synced.syncedBeds;
