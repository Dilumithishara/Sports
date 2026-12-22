import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CampusGear database...");

  // Clear existing data in dependency order for idempotent re-seeding
  await prisma.notification.deleteMany();
  await prisma.attendanceRecord.deleteMany();
  await prisma.borrowRecord.deleteMany();
  await prisma.practiceSession.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("campus123", 10);

  // Create demo users across all 4 roles
  const admin = await prisma.user.create({
    data: {
      name: "K. Perera",
      email: "admin@campusgear.edu",
      passwordHash,
      role: "ADMIN",
      studentId: "STAFF-PE-01",
      sport: "All Sports",
      phone: "+94 77 100 2001",
      avatarColor: "#0F172A",
    },
  });

  const coach = await prisma.user.create({
    data: {
      name: "Coach R. Fernando",
      email: "coach@campusgear.edu",
      passwordHash,
      role: "COACH",
      studentId: "COACH-04",
      sport: "Volleyball",
      phone: "+94 77 200 3002",
      avatarColor: "#059669",
    },
  });

  const captain = await prisma.user.create({
    data: {
      name: "P.W.M.D.T. Weerasooriya",
      email: "captain@campusgear.edu",
      passwordHash,
      role: "CAPTAIN",
      studentId: "2022/ICTS/93",
      sport: "Volleyball",
      phone: "+94 77 300 4003",
      avatarColor: "#0284C7",
    },
  });

  const player1 = await prisma.user.create({
    data: {
      name: "A. Silva",
      email: "player@campusgear.edu",
      passwordHash,
      role: "PLAYER",
      studentId: "2022/ICTS/41",
      sport: "Volleyball",
      phone: "+94 77 400 5004",
      avatarColor: "#7C3AED",
    },
  });

  const player2 = await prisma.user.create({
    data: {
      name: "N. Jayawardena",
      email: "player2@campusgear.edu",
      passwordHash,
      role: "PLAYER",
      studentId: "2022/ICTS/58",
      sport: "Cricket",
      phone: "+94 77 500 6005",
      avatarColor: "#D97706",
      borrowRestricted: true,
      restrictionReason:
        "Blocked due to 1 unresolved overdue equipment item(s). Return overdue gear and request clearance from a Coach, Captain, or Equipment Manager.",
    },
  });

  const player3 = await prisma.user.create({
    data: {
      name: "S. Kumara",
      email: "player3@campusgear.edu",
      passwordHash,
      role: "PLAYER",
      studentId: "2022/ICTS/72",
      sport: "Football",
      phone: "+94 77 600 7006",
      avatarColor: "#DC2626",
    },
  });

  const player4 = await prisma.user.create({
    data: {
      name: "D. Wijesinghe",
      email: "player4@campusgear.edu",
      passwordHash,
      role: "PLAYER",
      studentId: "2022/ICTS/19",
      sport: "Volleyball",
      phone: "+94 77 700 8007",
      avatarColor: "#0D9488",
    },
  });

  // Create sports equipment inventory
  const volleyballs = await prisma.equipment.create({
    data: {
      name: "Mikasa V200W Match Volleyballs",
      code: "VB-001",
      sport: "Volleyball",
      category: "Balls",
      quantityTotal: 10,
      quantityAvailable: 7,
      condition: "GOOD",
      status: "AVAILABLE",
      location: "Indoor Court Locker A",
      imageUrl: "/images/gear/volleyball.jpg",
      notes: "Official FIVB match balls for varsity training.",
    },
  });

  const volleyballNet = await prisma.equipment.create({
    data: {
      name: "Tournament Volleyball Net & Antenna Set",
      code: "VB-NET-02",
      sport: "Volleyball",
      category: "Nets & Goals",
      quantityTotal: 2,
      quantityAvailable: 2,
      condition: "GOOD",
      status: "AVAILABLE",
      location: "Indoor Court Store Room",
      imageUrl: "/images/gear/nets.jpg",
      notes: "Includes tension cables and boundary antennas.",
    },
  });

  const cricketKit = await prisma.equipment.create({
    data: {
      name: "Complete University Cricket Kit Bag",
      code: "CR-KIT-01",
      sport: "Cricket",
      category: "Kits",
      quantityTotal: 3,
      quantityAvailable: 2,
      condition: "MINOR_WEAR",
      status: "AVAILABLE",
      location: "Main Pavilion Locker B",
      imageUrl: "/images/gear/cricket.jpg",
      notes: "2 Willow bats, batting pads, gloves, helmet, and leather balls.",
    },
  });

  const cricketStumps = await prisma.equipment.create({
    data: {
      name: "Spring-Return Practice Stumps Set",
      code: "CR-ST-04",
      sport: "Cricket",
      category: "Training Gear",
      quantityTotal: 4,
      quantityAvailable: 3,
      condition: "GOOD",
      status: "AVAILABLE",
      location: "Main Pavilion Locker B",
      imageUrl: "/images/gear/cricket.jpg",
    },
  });

  const footballs = await prisma.equipment.create({
    data: {
      name: "Adidas Pro Training Footballs (Size 5)",
      code: "FB-003",
      sport: "Football",
      category: "Balls",
      quantityTotal: 12,
      quantityAvailable: 10,
      condition: "GOOD",
      status: "AVAILABLE",
      location: "Outdoor Grounds Shed",
      imageUrl: "/images/gear/football.jpg",
    },
  });

  const basketballs = await prisma.equipment.create({
    data: {
      name: "Spalding TF-1000 Basketballs",
      code: "BB-002",
      sport: "Basketball",
      category: "Balls",
      quantityTotal: 8,
      quantityAvailable: 8,
      condition: "GOOD",
      status: "AVAILABLE",
      location: "Basketball Court Cage",
      imageUrl: "/images/gear/basketball.jpg",
    },
  });

  const badmintonRackets = await prisma.equipment.create({
    data: {
      name: "Yonex Carbonex Badminton Rackets",
      code: "BD-RK-07",
      sport: "Badminton",
      category: "Rackets",
      quantityTotal: 6,
      quantityAvailable: 4,
      condition: "DAMAGED",
      status: "UNDER_REPAIR",
      location: "Sports Complex Repair Bench",
      imageUrl: "/images/gear/badminton.jpg",
      notes: "2 rackets awaiting string replacement.",
    },
  });

  const agilityCones = await prisma.equipment.create({
    data: {
      name: "Agility Cones & Training Bibs Pack",
      code: "TR-CN-11",
      sport: "General",
      category: "Training Gear",
      quantityTotal: 6,
      quantityAvailable: 6,
      condition: "GOOD",
      status: "AVAILABLE",
      location: "Main Store Shelf 3",
      imageUrl: "/images/gear/general.jpg",
    },
  });

  // Dates relative to current time for realistic active/upcoming/past views
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const tomorrowStr = tomorrow.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  // Practice sessions
  const pastSession = await prisma.practiceSession.create({
    data: {
      title: "Volleyball Serve & Spike Drills",
      sport: "Volleyball",
      date: yesterdayStr,
      startTime: "16:30",
      endTime: "18:30",
      venue: "University Indoor Court",
      notes: "Focus on jump serves and block timing.",
      status: "COMPLETED",
      attendanceFinalized: true,
      createdById: coach.id,
    },
  });

  const todaySession = await prisma.practiceSession.create({
    data: {
      title: "Varsity Volleyball Tactical Scrimmage",
      sport: "Volleyball",
      date: todayStr,
      startTime: "17:00",
      endTime: "19:00",
      venue: "University Indoor Court",
      notes: "Bring knee pads and water bottles. Gear issued 15 mins prior.",
      status: "SCHEDULED",
      attendanceFinalized: false,
      createdById: captain.id,
    },
  });

  const tomorrowSession = await prisma.practiceSession.create({
    data: {
      title: "Cricket Net Bowling & Fielding Session",
      sport: "Cricket",
      date: tomorrowStr,
      startTime: "06:30",
      endTime: "08:30",
      venue: "Main Cricket Ground Nets",
      notes: "Full protective kit mandatory for batting practice.",
      status: "SCHEDULED",
      attendanceFinalized: false,
      createdById: coach.id,
    },
  });

  // Attendance records for past finalized session
  await prisma.attendanceRecord.createMany({
    data: [
      {
        sessionId: pastSession.id,
        playerId: captain.id,
        status: "PRESENT",
        confirmed: true,
        confirmedById: coach.id,
      },
      {
        sessionId: pastSession.id,
        playerId: player1.id,
        status: "PRESENT",
        selfCheckedIn: true,
        selfCheckInAt: yesterday,
        confirmed: true,
        confirmedById: coach.id,
      },
      {
        sessionId: pastSession.id,
        playerId: player4.id,
        status: "LATE",
        selfCheckedIn: true,
        selfCheckInAt: yesterday,
        confirmed: true,
        confirmedById: coach.id,
        note: "Arrived 15 mins late after lab",
      },
    ],
  });

  // Attendance records for today's session (includes pending self-check-in awaiting confirmation)
  await prisma.attendanceRecord.createMany({
    data: [
      {
        sessionId: todaySession.id,
        playerId: captain.id,
        status: "PRESENT",
        confirmed: true,
        confirmedById: coach.id,
      },
      {
        sessionId: todaySession.id,
        playerId: player1.id,
        status: "PRESENT",
        selfCheckedIn: true,
        selfCheckInAt: now,
        confirmed: false,
        note: "Self check-in submitted",
      },
      {
        sessionId: todaySession.id,
        playerId: player4.id,
        status: "PENDING",
        confirmed: false,
      },
    ],
  });

  // Attendance records for tomorrow's session
  await prisma.attendanceRecord.createMany({
    data: [
      {
        sessionId: tomorrowSession.id,
        playerId: player2.id,
        status: "PENDING",
        confirmed: false,
      },
      {
        sessionId: tomorrowSession.id,
        playerId: player3.id,
        status: "PENDING",
        confirmed: false,
      },
    ],
  });

  // Borrow records: active, overdue, and returned with condition check
  const dueIn3Hours = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const overdueBy5Hours = new Date(now.getTime() - 5 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

  await prisma.borrowRecord.create({
    data: {
      equipmentId: volleyballs.id,
      borrowerId: captain.id,
      sessionId: todaySession.id,
      quantity: 3,
      purpose: "Evening Volleyball Tactical Scrimmage",
      borrowTime: now,
      dueTime: dueIn3Hours,
      status: "BORROWED",
      approvedById: admin.id,
    },
  });

  await prisma.borrowRecord.create({
    data: {
      equipmentId: cricketKit.id,
      borrowerId: player2.id,
      quantity: 1,
      purpose: "Inter-faculty cricket practice",
      borrowTime: yesterday,
      dueTime: overdueBy5Hours,
      status: "OVERDUE",
      reminderSent: true,
      approvedById: admin.id,
    },
  });

  await prisma.borrowRecord.create({
    data: {
      equipmentId: footballs.id,
      borrowerId: player3.id,
      quantity: 2,
      purpose: "Morning warm-up drills",
      borrowTime: twoDaysAgo,
      dueTime: yesterday,
      returnTime: yesterday,
      status: "RETURNED",
      returnCondition: "GOOD",
      conditionNotes: "Clean and properly inflated.",
      approvedById: admin.id,
      returnedById: admin.id,
    },
  });

  await prisma.borrowRecord.create({
    data: {
      equipmentId: badmintonRackets.id,
      borrowerId: player1.id,
      quantity: 2,
      purpose: "Doubles practice match",
      borrowTime: twoDaysAgo,
      dueTime: yesterday,
      returnTime: yesterday,
      status: "RETURNED",
      returnCondition: "DAMAGED",
      conditionNotes: "Frame string snapped during smash drill.",
      approvedById: admin.id,
      returnedById: admin.id,
    },
  });

  // Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: player1.id,
        type: "SESSION_SCHEDULED",
        title: "Practice Session Today: Varsity Volleyball Tactical Scrimmage",
        message: `Scheduled for ${todayStr} at 17:00 - 19:00 at University Indoor Court.`,
        link: `/sessions/${todaySession.id}`,
      },
      {
        userId: player2.id,
        type: "OVERDUE_REMINDER",
        title: "Overdue Return: Complete University Cricket Kit Bag",
        message:
          "Your borrowed Cricket Kit (CR-KIT-01) is overdue. Return it to the Main Pavilion Locker B to clear your borrow restriction.",
        link: "/borrows",
      },
      {
        userId: admin.id,
        type: "DAMAGE_ALERT",
        title: "Damage Logged: Yonex Carbonex Badminton Rackets",
        message:
          "Returned with condition DAMAGED (string snapped). Item status updated to UNDER_REPAIR.",
        link: "/inventory",
      },
      {
        userId: coach.id,
        type: "DAMAGE_ALERT",
        title: "Equipment Under Repair: BD-RK-07",
        message:
          "Yonex Carbonex Badminton Rackets flagged for repair by Equipment Manager.",
        link: "/inventory",
      },
    ],
  });

  // Ensure unused variable lint check doesn't complain
  void volleyballNet;
  void cricketStumps;
  void basketballs;
  void agilityCones;

  console.log("CampusGear seed complete!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
