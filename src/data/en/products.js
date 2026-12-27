// English texts of src/data/products.js. Only texts: models, photos and product links come from there.
const DESIGN_AND_MOUNTING = "Design and mounting";
const FEATURES = "Features";
const ANTENNAS = ["Number of antennas", "2 internal omnidirectional"];
const MAGNETS = ["Mounting", "Base with 3 neodymium magnets"];
const CONNECTORS = ["Connectors", "Standard RF connectors"];
const GAIN = ["Signal amplification", "20 dBm (low band) / 13 dBm (high band)"];
const POWER = ["Power supply / battery", "Not included"];

const carHolder = (fixation) => ({
  description: [
    "The car mount holds the D·Vision SDR detector securely inside a vehicle. It keeps the device in view of the driver or operator, so the electronic situation is easy to monitor on the move.",
    "The suction cup with a locking lever holds firmly on glass and other smooth surfaces, even with strong vibration and off-road driving. The swivel joint lets you find the best viewing angle and quickly change the position of the device.",
    "The mount is easy to install and remove without tools, and leaves the power connectors and detector controls within reach.",
  ],
  specs: {
    title: DESIGN_AND_MOUNTING,
    rows: [
      ["Mounting", fixation],
      ["Adjustment", "Swivel joint, 180° rotation, adjustable tilt"],
      ["Device grip", "Sliding clamp sized for D·Vision SDR"],
      ["Material", "Impact-resistant ABS plastic, silicone"],
    ],
  },
  lists: [
    {
      title: FEATURES,
      items: [
        "Compatible with the D·Vision SDR detector",
        "Resistant to vibration and temperature changes",
        "Free access to the Type-C port on the move",
        "Quick to install and remove",
      ],
    },
  ],
});

const amplifiedAntenna = (length) => ({
  short: `A two-antenna system with an active amplifier and a magnetic mount. Moves the signal reception point outside the vehicle, including an armored one, with a ${length} m cable.`,
  description: [
    "This active external antenna is designed specifically for the working frequencies of the D·Vision SDR detector. It places the receiving elements on the roof or body of the vehicle, so the metal body does not shield the signal and reception inside the cabin stays stable.",
    `Use on armored vehicles: the design of the system and the flexible low-loss RF cable are adapted for installation on armored vehicles. The cable length (${length} m) makes it easy to bring the connection into the cabin through service openings, armor plates or the rear window seal, without breaking the seal or damaging the cable.`,
    "Design and amplification: the module contains two internal omnidirectional antennas with an active signal amplifier, optimized for the detector's bands.",
    "Please note: the active amplifier needs its own power supply (from the vehicle's electrical system or a separate external battery).",
    "The antenna attaches to metal surfaces with a base of three neodymium magnets. It holds the module securely on the roof or body of the vehicle at high speed, with strong vibration and off-road.",
  ],
  specs: {
    title: DESIGN_AND_MOUNTING,
    rows: [ANTENNAS, GAIN, MAGNETS, ["Cable length", `${length} m`], CONNECTORS, POWER],
  },
  lists: [
    {
      title: FEATURES,
      items: [
        "Optimized for the D·Vision SDR bands",
        "Holds securely on the vehicle roof off-road",
        "No shielding by the vehicle body",
        "Suitable for running the cable into armored vehicles (under the body or through window seals)",
      ],
    },
    {
      title: "Operating notes",
      items: [
        "Risk of damage: EW equipment working nearby can damage the amplifier. Strictly control the order in which you switch them on.",
        "For regular vehicles: we recommend the antenna without an amplifier and with a 2 m cable. It is the best option for unarmored vehicles.",
      ],
    },
  ],
});

const spareAntenna = (band) => ({
  short: `Spare ${band}-band antenna for the D·Vision SDR detector.`,
  descriptionTitle: FEATURES,
  description: [
    "The antenna is designed and tested specifically for the working frequencies and parameters of D·Vision SDR. To keep maximum sensitivity and stable detection, we do not recommend third-party antennas, even with a similar range.",
  ],
});

export const productsEn = {
  catalog: "Catalog",
  model: "Model",
  description: "Description",
  add: "Add to order",
  added: "Added to order",
  compatible: "Compatible device",
  equipment: "Additional equipment",
  details: "Details",
  gallery: { label: "Product photos", photo: "Photo" },
  kit: {
    label: "Your kit",
    goods: { one: "item", few: "items", many: "items" },
    accessories: { one: "accessory", few: "accessories", many: "accessories" },
    total: "Total",
    checkout: "Place order",
  },
  shortNames: { detector: "D·Vision SDR detector", "car-antenna": "External antenna, 2\u00a0m" },
  items: {
    detector: {
      short: "Portable wide-band UAV detector (500–8700 MHz) based on an SDR platform.",
      keySpecs: {
        title: "Key specifications",
        rows: [
          ["Scanning range", ["500–8700 MHz"]],
          ["Full scan cycle", ["~9 seconds"]],
          ["Scanning distance", ["up to 5 km (500–7000\u00a0MHz);", "up to 3.5 km (7000–8700\u00a0MHz)"]],
        ],
      },
      description: [
        "D·Vision SDR is a new-generation device based on an SDR platform. It intercepts a radio signal and turns it into a video feed. The technology scans analog frequencies in the 500–8700 MHz range.",
        "Scanning starts automatically. Besides the audio alert when a drone is detected, the device shows a color image from the drone's camera, so you can quickly and accurately tell which way it is moving.",
        "Unlike similar devices based on classic video receivers, D·Vision SDR has an optimized architecture without active cooling. With no fan it works in complete silence, and the simpler hardware gives the best balance of price and capability on the market.",
        "Additional functions: checking your own EW systems and detecting digital UAVs.",
      ],
      specs: {
        title: "Specifications",
        rows: [
          ["Battery", "10,000 mAh"],
          ["Battery life", "Up to 6 hours"],
          ["Power", "USB Type-C · works while charging"],
          ["Dimensions without antennas", "130 × 80 × 25 mm"],
          ["Weight", "340 g"],
          ["Display", "4.3 inches"],
          ["Modes", "Night, sleep, volume control"],
          ["Interface languages", "Ukrainian and English"],
          ["Firmware update", "By USB cable: from a PC or a smartphone with Android 14+"],
        ],
      },
      lists: [
        {
          title: "Additional functions",
          items: [
            "Remote monitoring from a PC (Windows), tablet or phone (Android)",
            "EW system testing",
            "Digital UAV detection: DJI (Mavic), Walksnail, MESH",
            "Waterfall tool",
            "Monitoring a specific frequency or range",
            "Video and photo recording to an SD card",
          ],
        },
        {
          title: "Package contents",
          items: [
            "Drone detector",
            "2 omnidirectional antennas (antennas may differ from the photo)",
            "USB cable for connecting to the device",
            "Quick start guide",
            "Device passport",
          ],
        },
      ],
      options: ["car-antenna", "car-holder-02", ["molle-mount", "MOLLE mount"], "antenna-high", "antenna-low"],
    },
    "car-antenna": {
      title: "External car antenna, 2 m",
      short: "A two-antenna system with a magnetic mount and a 2 m cable that moves the signal reception point outside the vehicle.",
      description: [
        "This external antenna is designed specifically for the working frequencies of the D·Vision SDR detector. It places the receiving elements on the roof of the vehicle, so the metal body does not shield the signal and reception inside the cabin stays stable.",
        "It contains two internal antennas optimized for the detector's bands. A strong base with three neodymium magnets attaches it to metal surfaces and holds the module securely on the roof at high speed and with strong vibration.",
        "It comes with a flexible 2 m RF cable that has minimal signal loss and is easy to bring into the cabin.",
      ],
      specs: { title: DESIGN_AND_MOUNTING, rows: [ANTENNAS, MAGNETS, ["Cable length", "2 m"], CONNECTORS] },
      lists: [
        {
          title: FEATURES,
          items: [
            "Optimized for the D·Vision SDR bands",
            "Holds securely on the vehicle roof off-road",
            "No shielding by the vehicle body",
          ],
        },
      ],
    },
    "car-antenna-amp-5": amplifiedAntenna(5),
    "car-antenna-amp-10": amplifiedAntenna(10),
    "bunker-antenna": {
      short: "A two-antenna system with an amplifier and a 14 m RF cable that moves the signal reception point outside shelters and protected positions.",
      description: [
        "This external antenna is designed specifically for the working frequencies of the D·Vision SDR detector, for effective airspace monitoring directly from shelters, bunkers and underground command posts. It places the receiving module on the surface or at a height, so soil, ceilings and fortifications do not shield the signal.",
        "It contains two internal antennas and a built-in two-channel amplifier (20 dBm for the low band and 13 dBm for the high band), which compensates for signal loss in the long cable and keeps UAV detection highly sensitive. The receiving module is fastened with construction or tactical ties to any available structure (posts, trees, masts or parts of fortifications).",
        "It comes with a 14 m low-loss RF cable that keeps a safe distance between the operator's position and the reception point.",
      ],
      specs: {
        title: DESIGN_AND_MOUNTING,
        rows: [ANTENNAS, GAIN, ["Mounting", "Ties (masts, trees, fortifications)"], ["Cable length", "14 m"], CONNECTORS, POWER],
      },
      lists: [
        {
          title: FEATURES,
          items: [
            "Optimized for the D·Vision SDR bands",
            "The amplifier compensates for cable loss",
            "Protects personnel by moving the reception point away",
            "Quick field installation with ties",
          ],
        },
      ],
    },
    "car-holder-02": {
      short: "Universal mount with a reinforced suction cup for fixing the detector to a vehicle dashboard.",
      ...carHolder("Reinforced suction cup with a mechanical lever"),
    },
    "car-holder": {
      short: "Mount with a suction cup for fixing the detector to a vehicle dashboard.",
      ...carHolder("Suction cup with a mechanical lever"),
    },
    "molle-mount": {
      short: "Tactical MOLLE mount that holds the detector securely on your gear for convenient hands-free monitoring.",
      description: [
        "The mount fixes the D·Vision SDR detector to body armor, a plate carrier or other gear with the MOLLE system. It frees both hands for other tasks while the screen stays in view and you keep control of the situation around you.",
        "The mount is shaped for the size of the device and holds it firmly during active movement and over rough terrain. It is made of durable PETg, which gives high mechanical strength and resistance to impact, wear and outdoor conditions.",
        "It fits easily into tactical gear and leaves the detector's interface and controls within reach.",
      ],
      specs: {
        title: "Design and materials",
        rows: [
          ["Mounting", "Attaches to the MOLLE tactical system"],
          ["Material", "PETg (high strength, heat and impact resistance)"],
          ["Dimensions", "150 × 100 × 20 mm"],
          ["Weight", "150 g"],
        ],
      },
      lists: [
        {
          title: FEATURES,
          items: [
            "Compatible with the D·Vision SDR detector",
            "Holds the device securely and keeps your hands free for combat or everyday tasks",
            "Convenient screen angle for continuous monitoring",
            "Easy to install and resistant to mechanical stress in the field",
          ],
        },
      ],
    },
    "antenna-high": spareAntenna("high"),
    "antenna-low": spareAntenna("low"),
  },
};
