// English texts of src/data/home.js. Only texts: ids, images and videos come from there.
const inStock = "In stock";

export const homeEn = {
  hero: {
    tag: ["Scan time: ", "~9 seconds"],
    title: "D·Vision SDR",
    subtitle: "Wide-band drone detector, 500–8700 MHz",
    tags: ["Analog FPV", "DJI", "Walksnail", "MESH"],
    cta: "Order",
  },
  advantages: {
    title: "Key advantages of D·Vision SDR",
    range: { label: "Wide detection range", value: "500-8700 MHz" },
    coverage: { title: "No blind spots", text: ["Continuous coverage thanks to", "the SDR architecture"] },
    digital: { title: ["Digital drone", "detection"] },
    autonomy: { label: "Battery life", value: "up to 6 hours", text: "on battery power" },
    distance: { label: ["Long detection", "distance"], value: "up to 5 km" },
    station: { title: "Observation post", text: "PC connection and streaming" },
  },
  about: {
    title: ["D·Vision SDR is a portable UAV detector built on", "an SDR platform."],
    text: "The device scans the airwaves to give early warning of analog and digital drones.",
    tags: [
      "“Friendly” marking",
      "Estimate of distance to the threat",
      "Monitoring a specific frequency",
      "Narrowing the scan range",
      "Night mode",
      "Video and photo recording",
      "Additional tools",
    ],
  },
  products: {
    title: "D·Vision products",
    cta: "Order",
    items: {
      detector: { name: "D·Vision SDR detector", badge: "Pre-order" },
      "car-antenna": { name: "External antenna, 2\u00a0m", badge: inStock },
      "molle-mount": { name: "Body armor mount", badge: inStock },
      "car-holder-02": { name: "Universal car mount", badge: inStock },
      "car-antenna-amp-5": { name: "Amplified antenna, 5\u00a0m", badge: inStock },
      "car-antenna-amp-10": { name: "Amplified antenna, 10\u00a0m", badge: inStock },
      "bunker-antenna": { name: "Bunker antenna, 14\u00a0m", badge: inStock },
      "antenna-high": { name: "Antenna 2800 – 12000\u00a0MHz", badge: inStock },
      "antenna-low": { name: "Antenna 500 – 3000\u00a0MHz", badge: inStock },
    },
  },
  howItWorks: {
    title: ["How the", "SDR platform works"],
    text: "Most detectors wait for a ready-made picture from standard video receivers. D·Vision SDR digitizes and analyzes the radio signal itself.",
    steps: [
      { title: "Scanning the airwaves", answer: "The device steps through a wide frequency range in 10 MHz increments." },
      {
        title: "Analyzing raw data",
        answer: "The SDR digitizes the airwaves and studies the makeup of the radio signal itself instead of waiting for a ready-made picture.",
      },
      {
        title: "Searching for signatures",
        answer: "The processor searches the received signal for specific radio signatures typical of FPV video, DJI signals and more.",
      },
      {
        title: "Alert and display",
        answer:
          "When it finds a signature, the device alerts you instantly, adds the frequency to the list and shows the video feed on the display (if the video signal is compatible).",
      },
    ],
    note: "*No image is available for digital UAVs: the device gives an audio alert and shows the specific frequencies it detects.",
    diagram: {
      hardware: "Hardware",
      software: "Software processing",
      stream: "Digital data stream",
      hardwareSteps: ["Antenna", "Amplification", "Filtering", "Digitization"],
      adc: "ADC",
      softwareSteps: [["Digital", "filtering"], ["Frequency", "shift"], ["Demodulation"], ["Analysis /", "display"]],
      detectorLabel: "Detector",
      detectorName: "D·VISION SDR",
    },
  },
  tools: {
    title: "Additional D·Vision SDR tools",
    characteristics: "Features:",
    cta: "Order",
    items: [
      {
        title: "Digital UAV detection (DJI, Walksnail)",
        text: "A detection module for digital UAV signals that runs alongside analog channel monitoring.",
        points: [
          "One convenient interface for viewing analog video and detecting digital signals at the same time.",
          "Automatic alert when a digital drone is detected in range.",
          "Shows whether a UAV is approaching or moving away by its signal level (dBm).",
        ],
        note: "* No video image is available: the detector gives an audio alert and shows the specific frequencies it detects.",
      },
      {
        title: "Remote monitoring",
        text: "A tool for observing and controlling the D·Vision SDR detector remotely, without having to stay next to the device in a danger zone.",
        points: [
          "Connects by USB Type-C cable to a PC, laptop or Android device (smartphone or tablet).",
          "Lets you place the detector at the distance you need and work from a fixed shelter.",
          "Shows monitoring data in real time on an external screen.",
          "No separate app needed: the detector connects directly to your viewing device.",
        ],
      },
      {
        title: "Waterfall",
        text: "A visual display of the radio-frequency spectrum that helps you detect, analyze and record UAV radio emissions on different frequencies.",
        points: [
          "Clear view of signal intensity over time and frequency.",
          "Detects short bursts, frequency hops and hidden signals.",
          "Clearly separates UAV signals from background radio interference.",
          "Color gradation of signal strength for quick analysis of the situation.",
        ],
      },
      {
        title: "EW test",
        text: "A dedicated tool for checking that electronic warfare (EW) equipment is switched on and which frequencies it works on.",
        points: [
          "Checks the emissions and operation of EW equipment directly in the field.",
          "Records the frequency bands the equipment covers.",
        ],
      },
    ],
  },
  socialBanner: { title: ["Follow us for updates", "on social media"] },
  videos: {
    title: "D·Vision SDR features in action",
    play: "Watch video",
    close: "Close video",
    items: {
      "4XQrcEzfMow": { title: "Updated Waterfall tool view" },
      "-z9ZazLAXJg": { title: "New firmware update process" },
      G4NpKcNPwD4: { title: "MOLLE mount" },
      MTV1BMS2tQc: { title: "Remote control from a phone" },
    },
  },
  compare: {
    title: "Comparison with other detectors on the market",
    ours: { name: "D·Vision SDR", basis: "Based on an SDR platform" },
    theirs: { name: "Typical analog detector", basis: "Based on video receivers" },
    rows: [
      ["Frequency range", "500 – 8700 MHz (continuous)", ["1.2–\u20602.2\u00a0GHz\u00a0/ 2.86–\u20604.5\u00a0GHz\u00a0/ 4.86–\u20606.04\u00a0GHz\u00a0/", "6.04–\u20608.8\u00a0GHz"]],
      ["Blind spots", "None", "Present where receiver bands meet"],
      ["Scanning distance", "Up to 5 km", "From 4 km"],
      ["Detection speed", "~9 s", "~8 s"],
      ["Battery life", "4 – 6 hours", "2 – 6 hours"],
      ["Dimensions", "130 × 80 × 25 mm (compact)", "95 × 158 × 47 mm (bulky)"],
      ["Weight", "340 g", "400 – 650 g"],
      ["Price", true, "UAH 35,000 – 60,000"],
    ],
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      {
        question: "How is D·Vision SDR different from a detector based on video receivers?",
        answer: {
          intro:
            "Most classic analog detectors are built on standard video receivers with a fixed frequency grid. D·Vision SDR uses software-defined radio (SDR) technology. This gives two key technical advantages:",
          list: [
            "Continuous range with no blind spots: without classic video receivers in the design there are no gaps between bands, so the detector picks up even non-standard and shifted enemy frequencies.",
            "Flexibility: support for new UAV types is added through firmware updates, with no need to change the hardware.",
          ],
        },
      },
      {
        question: "How many scanning streams are there?",
        answer: {
          intro:
            "D·Vision SDR is a single-stream SDR detector. During auto-scan the device steps through the whole range from 500 to 8700 MHz in about 9 seconds. If the operator stops on a specific channel to watch an FPV video feed in detail, scanning of the rest of the range is paused.",
        },
      },
      {
        question: "Is it true that D·Vision SDR covers a continuous range?",
        answer: {
          intro:
            "Yes, that's true. Thanks to its SDR architecture, the device scans continuously within 500–8700 MHz, with no fixed channel grid and no blind spots between bands. This makes it possible to detect drones that work on non-standard, shifted or rare frequencies.",
        },
      },
      {
        question: "Why only 2 antennas?",
        answer: {
          intro:
            "Thanks to the wide bandwidth and an efficient SDR module, two omnidirectional antennas are enough to cover the entire working range. The first antenna is optimized for the low and mid bands, and the second for high frequencies.",
        },
      },
      {
        question: "What frequencies do these antennas cover?",
        answer: {
          intro: "The stock antennas cover the detector's entire spectrum:",
          list: ["Antenna 1 (Low Band): from 500 to 3000 MHz.", "Antenna 2 (High Band): from 3000 to 8700 MHz."],
        },
      },
      {
        question: "Can I connect external antennas?",
        answer: {
          intro: "Yes, D·Vision SDR supports external antennas. You can connect:",
          list: [
            "External car antennas (2–10 m cable): to move the reception point to the roof of the vehicle, so that its body does not shield the signal while driving.",
            "Bunker / stationary antennas (14 m cable): to place amplified antennas on a mast or in open ground.",
          ],
        },
      },
      {
        question: "Why is the device more affordable than similar ones?",
        answer: {
          intro:
            "Thanks to an optimized SDR architecture and passive cooling (no fan or complex mechanical parts), we were able to simplify the hardware and lower the production cost without losing reliability. See the catalog for the current price.",
        },
      },
    ],
  },
  footer: {
    copyright: "D·Vision SDR ™, 2026",
    legal:
      "Images, videos and texts from this website may not be used, including automated copying by software, without permission from the D·Vision SDR team.",
  },
  ui: { prev: "Back", next: "Next", themeToDark: "Dark theme", themeToLight: "Light theme" },
};
