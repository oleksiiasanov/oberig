// English texts of src/data/productFaq.js: the same products, questions and order.
const carAntenna = [
  {
    question: "Why do I need an external antenna in a vehicle?",
    answer: {
      intro:
        "The metal body is a barrier for radio waves and blocks much of the signal. Also, the lower the detector's antenna is, the more obstacles there are around it. An antenna on the roof solves both problems, so in a vehicle we recommend using the detector with an external antenna.",
    },
  },
  {
    question: "Does an external antenna increase the UAV detection distance?",
    answer: {
      intro:
        "It does not increase the detector's basic range. It helps get around physical obstacles, such as a vehicle body or armor, and gives you a stable signal inside. That is why the result is better than with a detector in the cabin and no external antenna.",
    },
  },
  {
    question: "Which cable length should I choose: 2, 5 or 10 meters?",
    answer: {
      intro: "It depends on the vehicle and where the detector will be:",
      list: [
        "2 m, without an amplifier: the best option for a regular, unarmored vehicle.",
        "5 or 10 m, with an amplifier: for armored vehicles, where the cable has to go in through service openings or seals. The amplifier compensates for signal loss in the cable and needs its own power supply, for example from the vehicle's electrical system.",
      ],
    },
  },
  {
    question: "Will the antenna stay on the roof while driving?",
    answer: {
      intro:
        "Yes. The antenna attaches to a metal surface with a base of three neodymium magnets. They hold it at high speed, off-road and during strong vibration.",
    },
  },
  {
    question: "Can I use the antenna near EW equipment?",
    answer: {
      intro:
        "Do not switch on powerful EW equipment right next to the antenna or detector. A very strong signal at close range can damage the amplifier, and sensitivity will then drop significantly. Keep your distance and control the order in which you switch things on.",
    },
  },
];

const spareAntenna = (range, other) => [
  {
    question: "What frequencies does this antenna cover?",
    answer: {
      intro: `This antenna works in the ${range} range. The second stock antenna covers ${other}. The ranges overlap, so there are no blind spots where they meet, and the detector switches antenna inputs automatically.`,
    },
  },
  {
    question: "Do I need to buy antennas together with the detector?",
    answer: {
      intro: "No, two stock antennas are already included with the detector. You need a separate antenna as a spare or to replace a damaged one.",
    },
  },
  {
    question: "When is it worth having a spare antenna?",
    answer: {
      intro:
        "Antennas are quite a vulnerable part of the detector. If you work in extreme conditions, we recommend keeping a spare at hand so that you can quickly replace a damaged one.",
    },
  },
  {
    question: "Can I use only one antenna?",
    answer: {
      intro:
        "No, you need both for the full range. The detector works on frequencies from 500 to 8700 MHz, and it is technically impossible to cover such a spectrum with one antenna.",
    },
  },
  {
    question: "Will antennas from other manufacturers work?",
    answer: {
      intro:
        "We do not recommend them, even if the range is similar. Our antennas are designed and tested specifically for the working frequencies of D·Vision SDR, so we cannot answer for how third-party antennas perform.",
    },
  },
];

const holderAngle = {
  question: "Can I change the screen angle?",
  answer: {
    intro: "Yes. The swivel joint rotates 180° and lets you adjust the tilt, so the screen can face the driver or the passenger.",
  },
};

const holderAntenna = {
  question: "Does the detector receive a signal well inside a vehicle?",
  answer: {
    intro:
      "The metal body blocks much of the signal. That is why we recommend an external antenna together with the mount: the detector stays in view while the antenna on the roof receives the signal.",
  },
};

export const productFaqEn = {
  detector: [
    {
      question: "Does the detector emit a signal, and can it be located?",
      answer: {
        intro:
          "The detector only receives and does not emit radio signals, so it cannot be located by radio emissions. For the same reason it does not jam other devices or interfere with them.",
      },
    },
    {
      question: "Does the detector show video from digital drones?",
      answer: {
        intro:
          "No, color video is available only from analog drones. DJI and Walksnail video links cannot be intercepted, but the detector picks up their signal, gives an audio alert and shows the frequency. The signal level tells you whether the drone is approaching or moving away.",
      },
    },
    {
      question: "How long does the battery last?",
      answer: {
        intro:
          "The 10,000 mAh battery lasts about 6 hours, and a full charge takes up to 3 hours. If there are many UAVs on the air and the detector works non-stop, the battery runs down faster. You can extend the working time with a power bank or a car charger.",
      },
    },
    {
      question: "Can I watch the detector from a shelter?",
      answer: {
        intro:
          "Yes. Place the detector outside and connect it to your device with a USB cable: the detector's screen opens in the browser, and you can control it remotely. No separate mobile app is needed. You can use:",
        list: [
          "a Windows PC or laptop;",
          "a smartphone or tablet with Android 14 or newer. Turn off its Wi-Fi and mobile network while it is connected.",
        ],
      },
    },
    {
      question: "Can the detector work near EW equipment?",
      answer: {
        intro:
          "Yes, but at a distance. Do not switch on powerful EW equipment right next to the detector: a very strong signal can damage its input amplifiers, and sensitivity will drop significantly. The built-in EW test tool helps you check whether your EW equipment is working.",
      },
    },
  ],
  "car-antenna": carAntenna,
  "car-antenna-amp-5": carAntenna,
  "car-antenna-amp-10": carAntenna,
  "bunker-antenna": [
    {
      question: "Why use an external antenna in a bunker?",
      answer: {
        intro:
          "Soil, ceilings and walls weaken the radio signal. The antenna receives it on the surface or at a height while you follow the situation from the shelter. It does not increase the detector's basic range, but it helps get around obstacles and gives you a stable signal.",
      },
    },
    {
      question: "Is the signal lost over a 14-meter cable?",
      answer: {
        intro:
          "A long cable does cause some loss, but the built-in amplifier compensates for it: 20 dBm for the low band and 13 dBm for the high band. The cable itself is a low-loss RF cable.",
      },
    },
    {
      question: "How do I mount the antenna?",
      answer: {
        intro:
          "Fasten the antenna with ties to any available support: a mast, a tree or part of a fortification. It connects to the detector through standard RF connectors.",
      },
    },
    {
      question: "What if I need 30 meters or more?",
      answer: {
        intro:
          "We do not make antennas with a cable that long, because the signal loss becomes too great. We recommend remote monitoring instead: place the detector itself outside and connect it with a USB Type-C cable to a PC, laptop or Android device in the shelter.",
      },
    },
    {
      question: "Will an external antenna from another manufacturer work?",
      answer: {
        intro:
          "We have not tested third-party antennas, so we cannot answer for how they perform. Our antenna was developed together with an antenna manufacturer specifically for D·Vision SDR and tested in the field.",
      },
    },
  ],
  "car-holder-02": [
    {
      question: "Where does the mount attach?",
      answer: { intro: "To the windshield or the dashboard. The surface must be smooth so that the suction cup sits tightly." },
    },
    {
      question: "Will it hold the detector off-road?",
      answer: {
        intro: "Yes. The reinforced suction cup with a mechanical lever holds the detector firmly even off-road and during strong vibration.",
      },
    },
    {
      question: "Does the mount fit a smartphone?",
      answer: { intro: "Yes, it is universal: the sliding clamp holds both the D·Vision SDR detector and a smartphone." },
    },
    holderAngle,
    holderAntenna,
  ],
  "car-holder": [
    {
      question: "Where does the mount attach?",
      answer: {
        intro: "The mount can be used in two ways:",
        list: [
          "On the long arm with a suction cup: for the windshield, dashboard or another hard, smooth surface.",
          "Without the arm: a compact version for an air vent, if you have the clip.",
        ],
      },
    },
    {
      question: "Will it hold the detector while driving?",
      answer: {
        intro:
          "Yes. A mechanical lever presses the suction cup down, and the clamp is sized for D·Vision SDR, so the detector stays in place even with vibration.",
      },
    },
    holderAngle,
    {
      question: "Can I charge the detector in the mount?",
      answer: {
        intro:
          "Yes, the Type-C port stays free. The detector works while charging, so on the road you can power it from a car charger or a power bank.",
      },
    },
    holderAntenna,
  ],
  "molle-mount": [
    {
      question: "What does the mount attach to?",
      answer: {
        intro:
          "To the MOLLE webbing of body armor, a plate carrier or other gear with this system. The mount is sized for the D·Vision SDR detector.",
      },
    },
    {
      question: "Can I look at the screen on the move?",
      answer: {
        intro: "Yes, and your hands stay free. The mount has two positions:",
        list: [
          "Open: the screen is in front of you and easy to view while moving.",
          "Closed: the mount sits close to the body armor and does not get in the way.",
        ],
      },
    },
    {
      question: "Is the detector held securely?",
      answer: {
        intro: "Yes. The updated design has a double locking system, and the mount is made of PETg, which resists impact and wear.",
      },
    },
    {
      question: "Can I take the detector out quickly?",
      answer: { intro: "Yes. In the updated design the detector is quick and easy to put in and take out." },
    },
    {
      question: "Does the mount weigh down my gear?",
      answer: { intro: "No, it weighs only 150 g." },
    },
  ],
  "antenna-high": spareAntenna("2800–12000 MHz", "500–3000 MHz"),
  "antenna-low": spareAntenna("500–3000 MHz", "2800–12000 MHz"),
};
