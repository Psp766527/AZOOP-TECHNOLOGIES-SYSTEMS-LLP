window.AZOOP_MULTIVERSE = {
  destinations: [
    { id: "software", title: "Software Engineering", position: [-1.6, 1.5, -68] },
    { id: "ai", title: "AI & Intelligent Automation", position: [2.2, 3.1, -73] },
    { id: "cloud", title: "Cloud & DevOps", position: [6.1, 1.8, -77] },
    { id: "health", title: "Digital Health Technology", position: [9.6, 2.9, -73] },
    { id: "product", title: "Product Engineering", position: [12.8, 1.6, -68] }
  ],
  cameras: {
    home: { pos: [1.4, 2.15, 7.8], look: [0.2, 2.05, -6] },
    universe: { pos: [4.6, 3.5, -52], look: [5.4, 2.1, -73] },
    journey: { pos: [4.2, 3.2, -60], look: [0, 1.8, -74] },
    lab: { pos: [6.2, 3.2, -114], look: [-1.2, 1.5, -132] },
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
    home: { pos: [2.5, 0, 3.6], yaw: -0.35, pose: "welcome" },
    universe: { pos: [8.4, 0, -62], yaw: -0.8, pose: "explore" },
    products: { pos: [4.6, 0, -242], yaw: -0.7, pose: "product" },
    vision: { pos: [2.4, 0, -346], yaw: 0.15, pose: "future" }
  }
};
