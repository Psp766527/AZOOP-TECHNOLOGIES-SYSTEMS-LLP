window.AZOOP_MULTIVERSE = {
  destinations: [
    { id: "software", title: "Software Engineering", position: [7.2, 1.5, -72] },
    { id: "ai", title: "AI & Intelligent Automation", position: [9.8, 2.8, -76] },
    { id: "cloud", title: "Cloud & DevOps", position: [12.3, 1.8, -78] },
    { id: "health", title: "Digital Health Technology", position: [14.6, 2.7, -74] },
    { id: "product", title: "Product Engineering", position: [16.8, 1.6, -71] }
  ],
  cameras: {
    home: { pos: [-2.6, 1.7, 9.1], look: [7.1, 2.18, -8.8] },
    homeStart: { pos: [-2.9, 1.88, 12.8], look: [6.6, 2.24, -7.6] },
    universe: { pos: [3.0, 3.15, -50], look: [11.6, 2.15, -75] },
    journey: { pos: [3.4, 3.05, -58], look: [11.0, 2.0, -75] },
    lab: { pos: [7.4, 3.0, -116], look: [0.2, 1.4, -132] },
    intelligence: { pos: [5.6, 2.7, -176], look: [4.2, 1.7, -190] },
    products: { pos: [5.4, 2.5, -231], look: [0.2, 1.8, -248] },
    partner: { pos: [0, 2.8, -286], look: [0, 1.6, -304] },
    about: { pos: [0.8, 2.6, -292], look: [0, 1.5, -308] },
    work: { pos: [-0.6, 2.7, -298], look: [0, 1.5, -314] },
    vision: { pos: [0, 2.9, -328], look: [0, 2.2, -356] },
    contact: { pos: [0, 2.6, -336], look: [0, 1.8, -356] }
  },
  order: ["home", "universe", "journey", "lab", "intelligence", "products", "partner", "about", "work", "vision", "contact"],
  robot: {
    home: { pos: [3.3, 0, 1.4], yaw: -0.55, pose: "welcome" },
    universe: { pos: [8.4, 0, -62], yaw: -0.8, pose: "explore" },
    products: { pos: [4.6, 0, -242], yaw: -0.7, pose: "product" },
    vision: { pos: [2.4, 0, -346], yaw: 0.15, pose: "future" },
    lab: { pos: [9.1, 0, -126], yaw: -1.15, pose: "engineer" }
  }
};
