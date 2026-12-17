
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("Adding sample stations...");

  // 1. Create stations
  const stationsData = [
    { stationCode: "NDLS", name: "New Delhi", city: "Delhi" },
    { stationCode: "CNB", name: "Kanpur Central", city: "Kanpur" },
    { stationCode: "LKO", name: "Lucknow", city: "Lucknow" },
    { stationCode: "BPL", name: "Bhopal Junction", city: "Bhopal" },
    { stationCode: "HWH", name: "Howrah Junction", city: "Kolkata" }
  ];

  for (const station of stationsData) {
    await prisma.station.upsert({
      where: {
        stationCode: station.stationCode
      },
      update: station,
      create: station
    });
  }

  // 2. Find stations by station code
  const ndls = await prisma.station.findUnique({
    where: { stationCode: "NDLS" }
  });

  const cnb = await prisma.station.findUnique({
    where: { stationCode: "CNB" }
  });

  const lko = await prisma.station.findUnique({
    where: { stationCode: "LKO" }
  });

  const bpl = await prisma.station.findUnique({
    where: { stationCode: "BPL" }
  });

  const hwh = await prisma.station.findUnique({
    where: { stationCode: "HWH" }
  });

  console.log("Adding sample train...");

  // 3. Create a train
  const train = await prisma.train.upsert({
    where: {
      trainNumber: "12001"
    },
    update: {
      name: "Sample Express"
    },
    create: {
      trainNumber: "12001",
      name: "Sample Express"
    }
  });

  // 4. Define train route
  const route = [
    {
      stationId: ndls.id,
      stopNumber: 1,
      departure: "06:00"
    },
    {
      stationId: cnb.id,
      stopNumber: 2,
      arrival: "11:00",
      departure: "11:10"
    },
    {
      stationId: lko.id,
      stopNumber: 3,
      arrival: "13:00",
      departure: "13:10"
    },
    {
      stationId: bpl.id,
      stopNumber: 4,
      arrival: "18:00",
      departure: "18:10"
    },
    {
      stationId: hwh.id,
      stopNumber: 5,
      arrival: "23:00"
    }
  ];

  // 5. Insert route stops
  for (const stop of route) {
    await prisma.trainRoute.upsert({
      where: {
        trainId_stopNumber: {
          trainId: train.id,
          stopNumber: stop.stopNumber
        }
      },
      update: {
        stationId: stop.stationId,
        arrival: stop.arrival ?? null,
        departure: stop.departure ?? null
      },
      create: {
        trainId: train.id,
        stationId: stop.stationId,
        stopNumber: stop.stopNumber,
        arrival: stop.arrival ?? null,
        departure: stop.departure ?? null
      }
    });
  }

  console.log("Sample stations and train added successfully!");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
