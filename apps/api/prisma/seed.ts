import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Airbnb India Clone database...");

  // Clean existing seed data cleanly
  await prisma.message.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.availabilityBlock.deleteMany();
  await prisma.listingImage.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Password@123", 10);

  const guest = await prisma.user.create({
    data: {
      email: "arjun.mehta@example.com",
      passwordHash,
      fullName: "Arjun Mehta",
      phone: "+91 98201 44512",
      location: "Mumbai, Maharashtra",
      bio: "Architect & slow traveler exploring coastal villas, heritage havelis, and quiet mountain cabins across India.",
      role: "GUEST",
      languages: JSON.stringify(["English", "Hindi", "Marathi"]),
      isVerified: true,
    },
  });

  const hostMeera = await prisma.user.create({
    data: {
      email: "meera.kapoor@example.com",
      passwordHash,
      fullName: "Meera Kapoor",
      phone: "+91 98110 88234",
      location: "Assagao, Goa",
      bio: "Hospitality curator & interior designer restoring Portuguese villas in Goa and boutique havelis in Rajasthan.",
      role: "HOST",
      isSuperhost: true,
      languages: JSON.stringify(["English", "Hindi", "Konkani"]),
      isVerified: true,
    },
  });

  const hostRohan = await prisma.user.create({
    data: {
      email: "rohan.nair@example.com",
      passwordHash,
      fullName: "Rohan Nair",
      phone: "+91 98450 22911",
      location: "Kochi, Kerala",
      bio: "Third-generation tea & coffee planter hosting serene backwater stays, misty hill cottages, and eco retreats.",
      role: "HOST",
      isSuperhost: true,
      languages: JSON.stringify(["English", "Malayalam", "Hindi"]),
      isVerified: true,
    },
  });

  const hostVikram = await prisma.user.create({
    data: {
      email: "vikram.rathore@example.com",
      passwordHash,
      fullName: "Vikram Singh Rathore",
      phone: "+91 94140 55109",
      location: "Jaipur, Rajasthan",
      bio: "Preserving 19th-century sandstone architecture across Jaipur and Udaipur with warm Rajasthani hospitality.",
      role: "HOST",
      isSuperhost: false,
      languages: JSON.stringify(["English", "Hindi"]),
      isVerified: true,
    },
  });

  const SEED_LISTINGS = [
    {
      ownerId: hostMeera.id,
      title: "Casa Sol · Portuguese Villa with Infinity Pool",
      headline: "Entire villa in Assagao, Goa",
      description:
        "Tucked beneath towering coconut palms in the leafy lanes of Assagao, Casa Sol is a lovingly restored 1920s Indo-Portuguese villa blended with modern resort comforts.\n\nUnwind by the private turquoise infinity pool surrounded by magenta bougainvillea, enjoy artisanal Goan breakfasts prepared on request, and reach Vagator and Anjuna beaches in just 10 minutes.",
      propertyType: "VILLA",
      roomType: "Entire home",
      category: "Pools",
      pricePerNight: 14500,
      cleaningFee: 1800,
      address: "18 Badem Church Road, Assagao",
      neighborhood: "Assagao",
      city: "Goa",
      state: "Goa",
      latitude: 15.5955,
      longitude: 73.7678,
      maxGuests: 6,
      bedrooms: 3,
      beds: 4,
      bathrooms: 3.5,
      amenities: ["wifi", "pool", "ac", "kitchen", "breakfast", "parking", "caretaker", "chef", "balcony", "tv", "self_checkin"],
      isGuestFavourite: true,
      avgRating: 4.96,
      images: ["/images/goa_villa.jpg", "/images/luxury_bedroom.jpg", "/images/udaipur_lake.jpg", "/images/mumbai_loft.jpg"],
    },
    {
      ownerId: hostVikram.id,
      title: "Darbar Courtyard · Royal Sandstone Haveli",
      headline: "Entire haveli suite in C-Scheme, Jaipur",
      description:
        "Step into a serene oasis inside Jaipur's Pink City heritage quarter. Hand-carved Jharokha arches frame a private turquoise plunge pool illuminated by brass lanterns at dusk.\n\nIncludes complimentary morning masala chai, block-printed cotton linens, and curated private heritage walks to Hawa Mahal and Amber Fort.",
      propertyType: "HAVELI",
      roomType: "Entire home",
      category: "Heritage",
      pricePerNight: 9800,
      cleaningFee: 1200,
      address: "42 Prithviraj Road, C-Scheme",
      neighborhood: "C-Scheme",
      city: "Jaipur",
      state: "Rajasthan",
      latitude: 26.9124,
      longitude: 75.7873,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      amenities: ["wifi", "pool", "ac", "breakfast", "caretaker", "parking", "balcony", "self_checkin", "tv"],
      isGuestFavourite: true,
      avgRating: 4.93,
      images: ["/images/jaipur_haveli.jpg", "/images/luxury_bedroom.jpg", "/images/udaipur_lake.jpg", "/images/goa_villa.jpg"],
    },
    {
      ownerId: hostMeera.id,
      title: "Pinecrest A-Frame · Snow-View Cedar Cabin",
      headline: "Entire cabin in Old Manali, Himachal Pradesh",
      description:
        "Wake up to unobstructed views of snow-dusted Himalayan peaks right through floor-to-ceiling cedar-framed glass.\n\nFeaturing a crackling stone fireplace, heated floors, high-speed fiber Wi-Fi for remote workations, and a private timber deck overlooking misty deodar pines.",
      propertyType: "CABIN",
      roomType: "Entire home",
      category: "Cabins",
      pricePerNight: 7200,
      cleaningFee: 900,
      address: "Upper Manu Temple Trail, Old Manali",
      neighborhood: "Old Manali",
      city: "Manali",
      state: "Himachal Pradesh",
      latitude: 32.2573,
      longitude: 77.1753,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      amenities: ["wifi", "workspace", "fireplace", "kitchen", "parking", "balcony", "bbq", "pet_friendly", "hot_tub"],
      isGuestFavourite: true,
      avgRating: 4.95,
      images: ["/images/manali_cabin.jpg", "/images/luxury_bedroom.jpg", "/images/coorg_coffee.jpg", "/images/rishikesh_retreat.jpg"],
    },
    {
      ownerId: hostRohan.id,
      title: "Emerald Kettuvallam · Private Backwater Boat",
      headline: "Entire houseboat in Alappuzha, Kerala",
      description:
        "Glide softly across mirror-calm emerald backwaters aboard a handcrafted teakwood luxury houseboat with your own onboard chef serving fresh Karimeen pollichathu and tender coconut.\n\nRelax on sun-drenched canopy loungers as palm groves drift by at golden sunrise.",
      propertyType: "HOUSEBOAT",
      roomType: "Entire home",
      category: "Boats",
      pricePerNight: 16500,
      cleaningFee: 0,
      address: "Punnamada Finishing Point Jetty",
      neighborhood: "Punnamada",
      city: "Alleppey",
      state: "Kerala",
      latitude: 9.5008,
      longitude: 76.3484,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      amenities: ["ac", "breakfast", "chef", "caretaker", "balcony", "tv"],
      isGuestFavourite: true,
      avgRating: 4.98,
      images: ["/images/kerala_houseboat.jpg", "/images/luxury_bedroom.jpg", "/images/goa_villa.jpg", "/images/coorg_coffee.jpg"],
    },
    {
      ownerId: hostVikram.id,
      title: "Pichola Marble Terrace · Lakefront Palace Suite",
      headline: "Entire suite in Lal Ghat, Udaipur",
      description:
        "Arguably the most romantic sunset view in Udaipur. Draped in sheer linen and carved white marble, this rooftop terrace suite looks straight across Lake Pichola toward illuminated island palaces.\n\nStroll directly to boutique cafés, boat jetties, and classical rooftop dining within 2 minutes.",
      propertyType: "HAVELI",
      roomType: "Entire home",
      category: "Lakefront",
      pricePerNight: 12400,
      cleaningFee: 1100,
      address: "9 Lal Ghat Lane, Old City",
      neighborhood: "Lal Ghat",
      city: "Udaipur",
      state: "Rajasthan",
      latitude: 24.5786,
      longitude: 73.6811,
      maxGuests: 2,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1.5,
      amenities: ["wifi", "ac", "breakfast", "balcony", "hot_tub", "caretaker", "self_checkin"],
      isGuestFavourite: true,
      avgRating: 4.94,
      images: ["/images/udaipur_lake.jpg", "/images/jaipur_haveli.jpg", "/images/luxury_bedroom.jpg", "/images/mumbai_loft.jpg"],
    },
    {
      ownerId: hostMeera.id,
      title: "Pali Hill Sky Loft · Arabian Sea Penthouse",
      headline: "Entire penthouse in Bandra West, Mumbai",
      description:
        "A sunlit architectural sanctuary soaring above the treetops of Pali Hill. Featuring curved bouclé seating, natural oak floors, curated Indian contemporary art, and sweeping sunset vistas over the Arabian Sea.\n\nSteps away from Bandra's finest specialty coffee bars, boutiques, and Carter Road promenade.",
      propertyType: "APARTMENT",
      roomType: "Entire home",
      category: "Design",
      pricePerNight: 18500,
      cleaningFee: 1500,
      address: "14th Road, Pali Hill, Bandra West",
      neighborhood: "Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      latitude: 19.0607,
      longitude: 72.8295,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2.5,
      amenities: ["wifi", "workspace", "ac", "kitchen", "washer", "tv", "gym", "parking", "ev_charger", "self_checkin"],
      isGuestFavourite: true,
      avgRating: 4.91,
      images: ["/images/mumbai_loft.jpg", "/images/luxury_bedroom.jpg", "/images/goa_villa.jpg", "/images/udaipur_lake.jpg"],
    },
    {
      ownerId: hostRohan.id,
      title: "Estate Mist Glasshouse · 12-Acre Coffee Retreat",
      headline: "Entire bungalow in Madikeri, Coorg",
      description:
        "Surrounded by private arabica coffee slopes and silver oaks, this glass-walled architectural bungalow brings the Western Ghats mist right into your living room.\n\nSip single-estate pour-over coffee on the wrap-around teak veranda and hike straight down to a seasonal estate stream.",
      propertyType: "COTTAGE",
      roomType: "Entire home",
      category: "Hill stations",
      pricePerNight: 8600,
      cleaningFee: 900,
      address: "Abbi Falls Estate Road, Madikeri",
      neighborhood: "Madikeri",
      city: "Coorg",
      state: "Karnataka",
      latitude: 12.4244,
      longitude: 75.7382,
      maxGuests: 5,
      bedrooms: 2,
      beds: 3,
      bathrooms: 2,
      amenities: ["wifi", "breakfast", "kitchen", "fireplace", "parking", "pet_friendly", "balcony", "bbq", "caretaker"],
      isGuestFavourite: true,
      avgRating: 4.92,
      images: ["/images/coorg_coffee.jpg", "/images/luxury_bedroom.jpg", "/images/manali_cabin.jpg", "/images/rishikesh_retreat.jpg"],
    },
    {
      ownerId: hostMeera.id,
      title: "Ganga Sanctuary · Bamboo Riverside Cottage",
      headline: "Entire cottage in Tapovan, Rishikesh",
      description:
        "Find effortless stillness at this handcrafted bamboo and river-stone sanctuary perched quietly above the emerald Ganges.\n\nIncludes complimentary sunrise yoga mats, organic vegetarian breakfast on the terrace, and peaceful mountain trails starting right outside the gate.",
      propertyType: "COTTAGE",
      roomType: "Entire home",
      category: "Amazing views",
      pricePerNight: 5900,
      cleaningFee: 600,
      address: "Byasi Riverside Path, Tapovan",
      neighborhood: "Tapovan",
      city: "Rishikesh",
      state: "Uttarakhand",
      latitude: 30.1292,
      longitude: 78.3215,
      maxGuests: 3,
      bedrooms: 1,
      beds: 2,
      bathrooms: 1,
      amenities: ["wifi", "workspace", "breakfast", "balcony", "parking", "ac", "self_checkin"],
      isGuestFavourite: true,
      avgRating: 4.89,
      images: ["/images/rishikesh_retreat.jpg", "/images/coorg_coffee.jpg", "/images/luxury_bedroom.jpg", "/images/manali_cabin.jpg"],
    },
    {
      ownerId: hostMeera.id,
      title: "Anjuna Palms · Minimalist Courtyard Villa",
      headline: "Entire villa in Vagator, Goa",
      description:
        "Minimalist lime-plastered Goan luxury featuring arched garden doorways, crisp ivory linens, and a sunlit lap pool minutes from Chapora Fort and Ozran cliffs.",
      propertyType: "VILLA",
      roomType: "Entire home",
      category: "Beachfront",
      pricePerNight: 11200,
      cleaningFee: 1500,
      address: "Small Vagator Lane, Bardez",
      neighborhood: "Vagator",
      city: "Goa",
      state: "Goa",
      latitude: 15.5988,
      longitude: 73.7399,
      maxGuests: 6,
      bedrooms: 3,
      beds: 3,
      bathrooms: 3,
      amenities: ["wifi", "pool", "ac", "kitchen", "parking", "washer", "tv", "self_checkin"],
      isGuestFavourite: false,
      avgRating: 4.87,
      images: ["/images/luxury_bedroom.jpg", "/images/goa_villa.jpg", "/images/mumbai_loft.jpg", "/images/udaipur_lake.jpg"],
    },
    {
      ownerId: hostRohan.id,
      title: "Cloud Valley Tea Bungalow · Private Estate",
      headline: "Entire bungalow in Devikulam, Munnar",
      description:
        "A serene colonial-era plantation bungalow framed by endless emerald tea terraces at 6,000 feet elevation. Ideal for families seeking crisp mountain air and cozy evenings.",
      propertyType: "COTTAGE",
      roomType: "Entire home",
      category: "Countryside",
      pricePerNight: 6800,
      cleaningFee: 800,
      address: "Lockhart Gap Road, Devikulam",
      neighborhood: "Devikulam",
      city: "Munnar",
      state: "Kerala",
      latitude: 10.0566,
      longitude: 77.1052,
      maxGuests: 6,
      bedrooms: 3,
      beds: 3,
      bathrooms: 3,
      amenities: ["wifi", "breakfast", "fireplace", "parking", "caretaker", "balcony", "kitchen"],
      isGuestFavourite: false,
      avgRating: 4.86,
      images: ["/images/coorg_coffee.jpg", "/images/manali_cabin.jpg", "/images/luxury_bedroom.jpg", "/images/kerala_houseboat.jpg"],
    },
    {
      ownerId: hostVikram.id,
      title: "Villa Veranda · Cliffside Pool Escape",
      headline: "Entire villa in Pawna Lake, Lonavala",
      description:
        "A quick 2-hour drive from Mumbai and Pune, this modern architectural villa overlooks the Sahyadri hills with a heated infinity pool, private lawn, and open-air barbecue lounge.",
      propertyType: "VILLA",
      roomType: "Entire home",
      category: "Luxe",
      pricePerNight: 21500,
      cleaningFee: 2500,
      address: "Tungarli Lakeview Enclave",
      neighborhood: "Tungarli",
      city: "Lonavala",
      state: "Maharashtra",
      latitude: 18.7557,
      longitude: 73.4091,
      maxGuests: 8,
      bedrooms: 4,
      beds: 5,
      bathrooms: 4.5,
      amenities: ["wifi", "pool", "ac", "kitchen", "bbq", "parking", "ev_charger", "chef", "caretaker", "tv", "pet_friendly"],
      isGuestFavourite: true,
      avgRating: 4.91,
      images: ["/images/goa_villa.jpg", "/images/mumbai_loft.jpg", "/images/luxury_bedroom.jpg", "/images/coorg_coffee.jpg"],
    },
    {
      ownerId: hostRohan.id,
      title: "Coconut Grove Lagoon Suite · Fort Kochi",
      headline: "Private boutique suite in Fort Kochi, Kerala",
      description:
        "Art-filled tropical sanctuary in historic Fort Kochi steps from Chinese fishing nets, spice warehouses, and contemporary art galleries.",
      propertyType: "APARTMENT",
      roomType: "Private room",
      category: "Tropical",
      pricePerNight: 4600,
      cleaningFee: 500,
      address: "Princess Street, Fort Kochi",
      neighborhood: "Fort Kochi",
      city: "Kochi",
      state: "Kerala",
      latitude: 9.9658,
      longitude: 76.2421,
      maxGuests: 2,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      amenities: ["wifi", "ac", "breakfast", "workspace", "balcony", "self_checkin"],
      isGuestFavourite: false,
      avgRating: 4.84,
      images: ["/images/kerala_houseboat.jpg", "/images/luxury_bedroom.jpg", "/images/rishikesh_retreat.jpg", "/images/goa_villa.jpg"],
    },
    {
      ownerId: hostVikram.id,
      title: "Amber Horizon · Boutique Heritage Studio",
      headline: "Entire studio in Amer Road, Jaipur",
      description:
        "Intimate designer studio blending handcrafted Rajasthani lime-plaster interiors with rooftop views of illuminated Nahargarh Fort.",
      propertyType: "STUDIO",
      roomType: "Entire home",
      category: "Heritage",
      pricePerNight: 3900,
      cleaningFee: 450,
      address: "Near Jal Mahal Promenade",
      neighborhood: "Amer Road",
      city: "Jaipur",
      state: "Rajasthan",
      latitude: 26.9535,
      longitude: 75.8462,
      maxGuests: 2,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      amenities: ["wifi", "ac", "workspace", "kitchen", "self_checkin", "tv"],
      isGuestFavourite: false,
      avgRating: 4.82,
      images: ["/images/jaipur_studio.jpg", "/images/jaipur_haveli.jpg", "/images/udaipur_lake.jpg", "/images/luxury_bedroom.jpg"],
    },
    {
      ownerId: hostMeera.id,
      title: "Cedar Ridge Lodge · Panoramic Mountain Suite",
      headline: "Entire cabin in Kasol & Parvati Valley",
      description:
        "Off-the-grid luxury timber retreat tucked high above the Parvati River with wood-fired heating, star-gazing skylight, and organic orchard farm meals.",
      propertyType: "CABIN",
      roomType: "Entire home",
      category: "Farms",
      pricePerNight: 5400,
      cleaningFee: 600,
      address: "Chalal Forest Ridge, Kullu",
      neighborhood: "Parvati Valley",
      city: "Manali",
      state: "Himachal Pradesh",
      latitude: 32.01,
      longitude: 77.3149,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 1.5,
      amenities: ["wifi", "fireplace", "breakfast", "kitchen", "pet_friendly", "balcony", "bbq"],
      isGuestFavourite: false,
      avgRating: 4.88,
      images: ["/images/manali_cabin.jpg", "/images/rishikesh_retreat.jpg", "/images/coorg_coffee.jpg", "/images/luxury_bedroom.jpg"],
    },
    {
      ownerId: hostMeera.id,
      title: "South Mumbai Art Deco Residence",
      headline: "Entire flat in Colaba, Mumbai",
      description:
        "High-ceilinged 1930s Art Deco apartment lovingly restored with terrazzo floors, vintage teak furniture, and sunlit balconies near the Gateway of India.",
      propertyType: "APARTMENT",
      roomType: "Entire home",
      category: "Design",
      pricePerNight: 9500,
      cleaningFee: 1000,
      address: "Pasta Lane, Colaba Causeway",
      neighborhood: "Colaba",
      city: "Mumbai",
      state: "Maharashtra",
      latitude: 18.9218,
      longitude: 72.8304,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      amenities: ["wifi", "ac", "workspace", "kitchen", "washer", "tv", "self_checkin"],
      isGuestFavourite: false,
      avgRating: 4.85,
      images: ["/images/mumbai_loft.jpg", "/images/luxury_bedroom.jpg", "/images/udaipur_lake.jpg"],
    },
    {
      ownerId: hostRohan.id,
      title: "Misty Nilgiris Glass Deck · Ooty Hills",
      headline: "Entire cottage in Coonoor, Ooty",
      description:
        "Peaceful Scandinavian-meets-Nilgiris hilltop cottage overlooking eucalyptus valleys and historic toy-train ridges.",
      propertyType: "COTTAGE",
      roomType: "Entire home",
      category: "Amazing views",
      pricePerNight: 6200,
      cleaningFee: 700,
      address: "Sims Park Ridge, Coonoor",
      neighborhood: "Coonoor",
      city: "Ooty",
      state: "Tamil Nadu",
      latitude: 11.353,
      longitude: 76.7959,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      bathrooms: 2,
      amenities: ["wifi", "fireplace", "parking", "kitchen", "breakfast", "balcony", "workspace"],
      isGuestFavourite: false,
      avgRating: 4.9,
      images: ["/images/rishikesh_retreat.jpg", "/images/coorg_coffee.jpg", "/images/manali_cabin.jpg", "/images/luxury_bedroom.jpg"],
    },
  ];

  const createdListings = [];
  for (const data of SEED_LISTINGS) {
    const { images, ...fields } = data;
    const listing = await prisma.listing.create({
      data: {
        ...fields,
        amenities: JSON.stringify(fields.amenities),
        highlights: JSON.stringify([
          { title: "Self check-in", subtitle: "Check yourself in effortlessly with the smart lockbox.", icon: "key" },
          { title: "Great location", subtitle: `Recent guests gave ${fields.city} a 5-star location rating.`, icon: "map-pin" },
          { title: "Free cancellation for 5 days", subtitle: "Plan flexibly with peace of mind.", icon: "calendar" },
        ]),
        houseRules: JSON.stringify(["No smoking indoors", "No loud parties after 10:00 PM", "Respect the neighbourhood"]),
        reviewCount: 2,
        images: {
          create: images.map((url, idx) => ({
            imageUrl: url,
            storageKey: `seed_${idx}_${fields.city.toLowerCase()}`,
            orderIndex: idx,
            isCover: idx === 0,
          })),
        },
      },
    });
    createdListings.push(listing);
  }

  // Create realistic past completed bookings + reviews for the top listings
  const reviewTexts = [
    "Absolutely breathtaking home! Every single corner felt curated out of a design magazine, spotless linens, and our host made us feel right at home.",
    "One of our favourite weekend trips in India this year. Morning coffee on the deck alone was worth every rupee — already planning our return!",
  ];

  for (let i = 0; i < 6; i++) {
    const lst = createdListings[i];
    const pastIn = new Date();
    pastIn.setDate(pastIn.getDate() - (35 + i * 7));
    const pastOut = new Date(pastIn);
    pastOut.setDate(pastOut.getDate() + 3);

    const baseAmount = lst.pricePerNight * 3;
    const serviceFee = Math.round((baseAmount + lst.cleaningFee) * 0.12);
    const taxAmount = Math.round(baseAmount * (lst.pricePerNight > 7500 ? 0.18 : 0.12));
    const totalAmount = baseAmount + lst.cleaningFee + serviceFee + taxAmount;

    const bk = await prisma.booking.create({
      data: {
        confirmationCode: `HMSEED0${i + 1}`,
        listingId: lst.id,
        guestId: guest.id,
        checkIn: pastIn,
        checkOut: pastOut,
        adults: 2,
        guestsCount: 2,
        nights: 3,
        pricePerNight: lst.pricePerNight,
        baseAmount,
        cleaningFee: lst.cleaningFee,
        serviceFee,
        taxAmount,
        totalAmount,
        status: "COMPLETED",
        payment: {
          create: {
            provider: "RAZORPAY",
            method: "UPI",
            providerOrderId: `order_seed_${i + 1}`,
            providerPaymentId: `pay_seed_${i + 1}`,
            amount: totalAmount,
            status: "PAID",
          },
        },
      },
    });

    await prisma.review.create({
      data: {
        bookingId: bk.id,
        listingId: lst.id,
        authorId: guest.id,
        ratingOverall: 5,
        ratingCleanliness: 5,
        ratingAccuracy: 5,
        ratingCheckin: 5,
        ratingCommunication: 5,
        ratingLocation: 5,
        ratingValue: 5,
        comment: reviewTexts[i % reviewTexts.length],
        hostReply: "Thank you so much for being wonderful guests, Arjun! You're always welcome back anytime.",
        hostRepliedAt: new Date(),
      },
    });

    await prisma.listing.update({
      where: { id: lst.id },
      data: { reviewCount: 1, avgRating: lst.avgRating },
    });
  }

  // Upcoming confirmed booking for demo guest & host dashboard
  const upIn = new Date();
  upIn.setDate(upIn.getDate() + 25);
  const upOut = new Date(upIn);
  upOut.setDate(upOut.getDate() + 4);
  const firstListing = createdListings[0];
  const upBase = firstListing.pricePerNight * 4;
  const upSvc = Math.round((upBase + firstListing.cleaningFee) * 0.12);
  const upTax = Math.round(upBase * 0.18);
  const upTotal = upBase + firstListing.cleaningFee + upSvc + upTax;

  await prisma.booking.create({
    data: {
      confirmationCode: "HMUPCM26",
      listingId: firstListing.id,
      guestId: guest.id,
      checkIn: upIn,
      checkOut: upOut,
      adults: 4,
      guestsCount: 4,
      nights: 4,
      pricePerNight: firstListing.pricePerNight,
      baseAmount: upBase,
      cleaningFee: firstListing.cleaningFee,
      serviceFee: upSvc,
      taxAmount: upTax,
      totalAmount: upTotal,
      status: "CONFIRMED",
      specialRequest: "Would love early check-in around 12:30 PM if the villa is ready!",
      payment: {
        create: {
          provider: "RAZORPAY",
          method: "CARD",
          providerOrderId: "order_upcoming_demo",
          providerPaymentId: "pay_upcoming_demo",
          amount: upTotal,
          status: "PAID",
        },
      },
    },
  });

  // Save a couple wishlists for Demo Guest
  await prisma.wishlist.createMany({
    data: [
      { userId: guest.id, listingId: createdListings[0].id },
      { userId: guest.id, listingId: createdListings[2].id },
      { userId: guest.id, listingId: createdListings[4].id },
    ],
  });

  // Seed a friendly guest <-> host message thread
  const threadKey = `L${firstListing.id}_U${Math.min(guest.id, hostMeera.id)}_U${Math.max(guest.id, hostMeera.id)}`;
  await prisma.message.createMany({
    data: [
      {
        threadKey,
        listingId: firstListing.id,
        senderId: guest.id,
        receiverId: hostMeera.id,
        body: "Hi Meera! Excited for our stay at Casa Sol. Is private airport transfer available from Mopa?",
        isRead: true,
      },
      {
        threadKey,
        listingId: firstListing.id,
        senderId: hostMeera.id,
        receiverId: guest.id,
        body: "Hi Arjun! Warm welcome — yes, our trusted driver can pick you up right at Mopa arrivals. I'll share the contact a day before check-in!",
        isRead: false,
      },
    ],
  });

  console.log(`Seed complete! Created ${createdListings.length} Indian luxury listings, reviews, bookings, wishlists, and messages.`);
  console.log("Demo Guest:     arjun.mehta@example.com / Password@123");
  console.log("Demo Superhost: meera.kapoor@example.com / Password@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
