// English copy for catalog items whose English fields are still empty in the catalog admin.
// Used only while the API has no English name for the item; once the admin is filled in, the API wins.
export const CATALOG_EN = {
  "car-holder-02": {
    name: "Universal Car Holder",
    model: "DV-CH 02",
    short: "A universal mount on a reinforced vacuum suction cup for securing the detector to a car dashboard.",
    description: [
      "The car holder is designed to securely mount the D·Vision SDR detector inside a vehicle. The mount places the device within the driver's or operator's line of sight, providing convenient monitoring of the radio-electronic environment while driving.",
      "A vacuum suction cup with a locking lever holds firmly on glass or smooth surfaces even under heavy vibration and off-road driving. A hinge mechanism lets you pick the optimal screen viewing angle and quickly reorient the device.",
      "The holder installs and removes without extra tools, keeping the detector's power ports and controls freely accessible.",
    ],
    functionality: {
      title: "Features",
      items: [
        "Compatible with the D·Vision SDR detector",
        "Resistant to vibration and temperature swings",
        "Free access to the Type-C port while driving",
        "Quick to install and remove",
      ],
    },
    characteristics: [
      {
        title: "Build and mounting",
        rows: [
          ["Surface fixation", "Reinforced vacuum suction cup with a locking lever"],
          ["Adjustment", "Hinge joint, 180° rotation, tilt-angle selection"],
          ["Device fixation", "Sliding mechanism sized for the D·Vision SDR"],
          ["Material", "Impact-resistant ABS plastic, silicone"],
        ],
      },
    ],
  },
};
