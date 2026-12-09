function createTexture(scene, key, width, height, draw) {
  if (scene.textures.exists(key)) {
    return;
  }

  const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
  draw(graphics);
  graphics.generateTexture(key, width, height);
  graphics.destroy();
}

function createTodoliBody(scene) {
  createTexture(scene, 'todoli-body', 164, 184, (graphics) => {
    graphics.fillStyle(0x34445d, 0.18);
    graphics.fillEllipse(82, 176, 76, 11);

    graphics.fillStyle(0xffffff, 1);
    graphics.lineStyle(4, 0x59657a, 1);
    graphics.fillStyle(0x68a9e8, 1);
    graphics.lineStyle(4, 0x477fb6, 1);
    graphics.fillRoundedRect(38, 48, 88, 83, 25);
    graphics.strokeRoundedRect(38, 48, 88, 83, 25);

    graphics.fillStyle(0x5274c7, 1);
    graphics.lineStyle(4, 0x405d9d, 1);
    graphics.fillRoundedRect(47, 105, 70, 38, 13);
    graphics.strokeRoundedRect(47, 105, 70, 38, 13);
    graphics.fillStyle(0x6f8de0, 1);
    graphics.fillRoundedRect(59, 94, 46, 28, 10);
    graphics.lineStyle(3, 0x405d9d, 1);
    graphics.strokeRoundedRect(59, 94, 46, 28, 10);
    graphics.fillStyle(0xf8d56b, 1);
    graphics.fillCircle(68, 105, 3);
    graphics.fillCircle(96, 105, 3);

    graphics.fillStyle(0xffffff, 0.3);
    graphics.fillRoundedRect(48, 57, 14, 45, 7);
    graphics.lineStyle(2, 0x94c9f1, 0.8);
    graphics.beginPath();
    graphics.moveTo(64, 60);
    graphics.lineTo(99, 60);
    graphics.strokePath();
  });
}

function createTodoliHead(scene) {
  createTexture(scene, 'todoli-head', 128, 128, (graphics) => {
    graphics.fillStyle(0x34445d, 0.12);
    graphics.fillEllipse(64, 117, 66, 10);
    graphics.fillStyle(0xffffff, 1);
    graphics.lineStyle(4, 0x59657a, 1);
    graphics.fillEllipse(64, 63, 53, 54);
    graphics.strokeEllipse(64, 63, 53, 54);
    graphics.fillStyle(0xf7fbff, 1);
    graphics.fillEllipse(48, 35, 18, 8);

    graphics.fillStyle(0xf3a4b4, 0.85);
    graphics.fillEllipse(32, 81, 18, 9);
    graphics.fillEllipse(96, 81, 18, 9);
    graphics.fillStyle(0x59657a, 1);
    graphics.fillEllipse(47, 63, 9, 15);
    graphics.fillEllipse(81, 63, 9, 15);
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(45, 59, 3);
    graphics.fillCircle(79, 59, 3);
    graphics.fillStyle(0xffc7cf, 1);
    graphics.fillEllipse(64, 79, 20, 15);
    graphics.fillStyle(0xe98b9c, 1);
    graphics.fillTriangle(58, 76, 70, 76, 64, 83);
    graphics.lineStyle(2, 0x59657a, 1);
    graphics.beginPath();
    graphics.moveTo(64, 83);
    graphics.lineTo(64, 88);
    graphics.lineTo(59, 91);
    graphics.moveTo(64, 88);
    graphics.lineTo(69, 91);
    graphics.strokePath();
    graphics.fillStyle(0xffffff, 0.78);
    graphics.fillCircle(31, 51, 3);
    graphics.fillCircle(97, 51, 3);
  });
}

function createTodoliEar(scene) {
  createTexture(scene, 'todoli-ear', 42, 100, (graphics) => {
    graphics.fillStyle(0xffffff, 1);
    graphics.lineStyle(3, 0x59657a, 1);
    graphics.fillRoundedRect(4, 4, 34, 91, 17);
    graphics.strokeRoundedRect(4, 4, 34, 91, 17);
    graphics.fillStyle(0xf4a6b8, 1);
    graphics.fillRoundedRect(13, 17, 16, 66, 8);
    graphics.fillStyle(0xffd9df, 0.72);
    graphics.fillRoundedRect(16, 20, 5, 48, 3);
  });
}

function createTodoliLeg(scene) {
  createTexture(scene, 'todoli-leg', 52, 76, (graphics) => {
    graphics.fillStyle(0x405d9d, 1);
    graphics.lineStyle(3, 0x344d83, 1);
    graphics.fillRoundedRect(12, 3, 28, 48, 12);
    graphics.strokeRoundedRect(12, 3, 28, 48, 12);
    graphics.fillStyle(0xffffff, 1);
    graphics.lineStyle(3, 0x59657a, 1);
    graphics.fillEllipse(27, 59, 34, 21);
    graphics.strokeEllipse(27, 59, 34, 21);
    graphics.fillStyle(0xe5edf6, 1);
    graphics.fillEllipse(22, 56, 12, 5);
  });
}

function createTodoliArm(scene) {
  createTexture(scene, 'todoli-arm', 40, 58, (graphics) => {
    graphics.fillStyle(0xffffff, 1);
    graphics.lineStyle(3, 0x59657a, 1);
    graphics.fillRoundedRect(7, 4, 26, 43, 13);
    graphics.strokeRoundedRect(7, 4, 26, 43, 13);
    graphics.fillStyle(0xf7fbff, 1);
    graphics.fillEllipse(20, 42, 13, 17);
  });
}

function createCarrot(scene, key, golden = false) {
  const body = golden ? 0xffc933 : 0xf28b35;
  const outline = golden ? 0xb87916 : 0xc76828;
  const highlight = golden ? 0xffef9c : 0xffbd63;
  createTexture(scene, key, 76, 96, (graphics) => {
    graphics.fillStyle(0x34445d, 0.14);
    graphics.fillEllipse(38, 89, 27, 7);
    graphics.fillStyle(0x46935e, 1);
    graphics.fillEllipse(27, 15, 15, 27);
    graphics.fillEllipse(43, 13, 15, 31);
    graphics.fillEllipse(54, 19, 13, 25);
    graphics.fillStyle(0x76c879, 1);
    graphics.fillEllipse(43, 12, 6, 20);
    graphics.fillStyle(body, 1);
    graphics.lineStyle(4, outline, 1);
    graphics.beginPath();
    graphics.moveTo(18, 29);
    graphics.lineTo(58, 29);
    graphics.lineTo(42, 78);
    graphics.lineTo(38, 88);
    graphics.lineTo(34, 78);
    graphics.closePath();
    graphics.fillPath();
    graphics.strokePath();
    graphics.fillStyle(highlight, 0.95);
    graphics.beginPath();
    graphics.moveTo(24, 34);
    graphics.lineTo(32, 34);
    graphics.lineTo(38, 73);
    graphics.closePath();
    graphics.fillPath();
    graphics.lineStyle(2, outline, 0.7);
    graphics.beginPath();
    graphics.moveTo(47, 46);
    graphics.lineTo(53, 48);
    graphics.moveTo(41, 61);
    graphics.lineTo(46, 63);
    graphics.strokePath();
    if (golden) {
      graphics.fillStyle(0xffffff, 0.95);
      graphics.fillEllipse(48, 37, 5, 9);
      graphics.fillCircle(58, 21, 3);
    }
  });
}

function createSnail(scene) {
  createTexture(scene, 'enemy-snail', 108, 76, (graphics) => {
    graphics.fillStyle(0x34445d, 0.16);
    graphics.fillEllipse(55, 68, 76, 9);
    graphics.fillStyle(0x76b765, 1);
    graphics.lineStyle(3, 0x47754f, 1);
    graphics.fillRoundedRect(17, 43, 75, 23, 11);
    graphics.strokeRoundedRect(17, 43, 75, 23, 11);
    graphics.fillStyle(0xa6d47f, 1);
    graphics.fillRoundedRect(26, 45, 49, 7, 4);

    graphics.fillStyle(0x9b593d, 1);
    graphics.lineStyle(4, 0x744431, 1);
    graphics.fillCircle(49, 39, 27);
    graphics.strokeCircle(49, 39, 27);
    graphics.fillStyle(0xe7a15f, 1);
    graphics.fillCircle(49, 36, 22);
    graphics.lineStyle(3, 0xb96c42, 1);
    graphics.beginPath();
    graphics.arc(49, 36, 15, 0.1, Math.PI * 1.75);
    graphics.strokePath();
    graphics.beginPath();
    graphics.arc(49, 36, 7, 0, Math.PI * 1.65);
    graphics.strokePath();
    graphics.fillStyle(0xffd195, 0.72);
    graphics.fillEllipse(39, 25, 10, 6);

    graphics.lineStyle(3, 0x47754f, 1);
    graphics.beginPath();
    graphics.moveTo(76, 48);
    graphics.lineTo(81, 25);
    graphics.moveTo(88, 48);
    graphics.lineTo(95, 29);
    graphics.strokePath();
    graphics.fillStyle(0xfff8de, 1);
    graphics.fillCircle(81, 24, 6);
    graphics.fillCircle(95, 28, 6);
    graphics.fillStyle(0x34445d, 1);
    graphics.fillCircle(83, 24, 2);
    graphics.fillCircle(97, 28, 2);
    graphics.lineStyle(2, 0x36563d, 1);
    graphics.beginPath();
    graphics.arc(84, 49, 7, 0.2, Math.PI * 0.75);
    graphics.strokePath();
  });
}

function createRock(scene) {
  createTexture(scene, 'obstacle-rock', 116, 82, (graphics) => {
    graphics.fillStyle(0x34445d, 0.2);
    graphics.fillEllipse(58, 72, 82, 10);
    graphics.fillStyle(0x697584, 1);
    graphics.lineStyle(4, 0x475261, 1);
    graphics.beginPath();
    graphics.moveTo(14, 65);
    graphics.lineTo(10, 42);
    graphics.lineTo(25, 17);
    graphics.lineTo(47, 8);
    graphics.lineTo(72, 13);
    graphics.lineTo(99, 36);
    graphics.lineTo(104, 60);
    graphics.lineTo(83, 69);
    graphics.closePath();
    graphics.fillPath();
    graphics.strokePath();
    graphics.fillStyle(0x9ca7b5, 1);
    graphics.beginPath();
    graphics.moveTo(18, 43);
    graphics.lineTo(29, 21);
    graphics.lineTo(47, 13);
    graphics.lineTo(62, 18);
    graphics.lineTo(47, 42);
    graphics.closePath();
    graphics.fillPath();
    graphics.fillStyle(0xc5ced8, 0.9);
    graphics.fillEllipse(35, 26, 17, 7);
    graphics.fillEllipse(78, 35, 16, 6);
    graphics.lineStyle(3, 0x525d6d, 0.8);
    graphics.beginPath();
    graphics.moveTo(69, 22);
    graphics.lineTo(62, 35);
    graphics.lineTo(67, 43);
    graphics.moveTo(34, 49);
    graphics.lineTo(41, 56);
    graphics.strokePath();
  });
}

function createTree(scene) {
  createTexture(scene, 'obstacle-tree', 132, 184, (graphics) => {
    graphics.fillStyle(0x34445d, 0.18);
    graphics.fillEllipse(66, 176, 84, 11);
    graphics.fillStyle(0x805038, 1);
    graphics.lineStyle(4, 0x60402f, 1);
    graphics.fillRoundedRect(54, 69, 28, 104, 10);
    graphics.strokeRoundedRect(54, 69, 28, 104, 10);
    graphics.fillStyle(0xb77a50, 0.8);
    graphics.fillRoundedRect(60, 82, 7, 73, 4);

    graphics.fillStyle(0x327c52, 1);
    graphics.lineStyle(4, 0x286443, 1);
    graphics.fillCircle(65, 50, 39);
    graphics.strokeCircle(65, 50, 39);
    graphics.fillCircle(36, 67, 31);
    graphics.strokeCircle(36, 67, 31);
    graphics.fillCircle(94, 67, 31);
    graphics.strokeCircle(94, 67, 31);
    graphics.fillStyle(0x55a86b, 1);
    graphics.fillCircle(59, 41, 28);
    graphics.fillCircle(31, 61, 22);
    graphics.fillCircle(88, 61, 22);
    graphics.fillStyle(0x9bd786, 0.85);
    graphics.fillCircle(49, 30, 7);
    graphics.fillCircle(79, 53, 6);
    graphics.fillCircle(27, 53, 5);
    graphics.fillStyle(0xffd56c, 1);
    graphics.fillCircle(43, 77, 4);
    graphics.fillCircle(83, 75, 4);
  });
}

function createDestinationHouse(scene) {
  createTexture(scene, 'destination-house', 240, 200, (graphics) => {
    graphics.fillStyle(0x34445d, 0.18);
    graphics.fillEllipse(120, 190, 218, 16);
    graphics.fillStyle(0x9bd786, 1);
    graphics.fillEllipse(27, 178, 36, 15);
    graphics.fillEllipse(213, 178, 36, 15);
    graphics.fillStyle(0xf4dfbd, 1);
    graphics.lineStyle(5, 0x8c6b56, 1);
    graphics.fillRoundedRect(35, 83, 170, 99, 8);
    graphics.strokeRoundedRect(35, 83, 170, 99, 8);
    graphics.fillStyle(0xc96e57, 1);
    graphics.lineStyle(5, 0x8b4e45, 1);
    graphics.beginPath();
    graphics.moveTo(20, 91);
    graphics.lineTo(120, 15);
    graphics.lineTo(220, 91);
    graphics.closePath();
    graphics.fillPath();
    graphics.strokePath();
    graphics.fillStyle(0xe59a77, 1);
    graphics.fillTriangle(31, 82, 120, 23, 120, 82);
    graphics.fillStyle(0x8fc7e8, 1);
    graphics.lineStyle(4, 0xffffff, 1);
    graphics.fillRoundedRect(53, 105, 37, 39, 5);
    graphics.strokeRoundedRect(53, 105, 37, 39, 5);
    graphics.fillRoundedRect(150, 105, 37, 39, 5);
    graphics.strokeRoundedRect(150, 105, 37, 39, 5);
    graphics.lineStyle(3, 0xffffff, 0.9);
    graphics.beginPath();
    graphics.moveTo(71, 106);
    graphics.lineTo(71, 143);
    graphics.moveTo(53, 124);
    graphics.lineTo(90, 124);
    graphics.moveTo(168, 106);
    graphics.lineTo(168, 143);
    graphics.moveTo(150, 124);
    graphics.lineTo(187, 124);
    graphics.strokePath();
    graphics.fillStyle(0x805038, 1);
    graphics.lineStyle(4, 0x60402f, 1);
    graphics.fillRoundedRect(101, 112, 38, 70, 7);
    graphics.strokeRoundedRect(101, 112, 38, 70, 7);
    graphics.fillStyle(0xffd56c, 1);
    graphics.fillCircle(130, 149, 3);
    graphics.fillStyle(0x9bd786, 1);
    graphics.fillCircle(26, 155, 16);
    graphics.fillCircle(214, 155, 16);
    graphics.fillStyle(0xf6a7b3, 1);
    graphics.fillCircle(26, 150, 5);
    graphics.fillCircle(214, 150, 5);
  });
}

export function createGameTextures(scene) {
  createTodoliBody(scene);
  createTodoliHead(scene);
  createTodoliEar(scene);
  createTodoliLeg(scene);
  createTodoliArm(scene);
  createCarrot(scene, 'item-carrot');
  createCarrot(scene, 'item-golden-carrot', true);
  createSnail(scene);
  createRock(scene);
  createTree(scene);
  createDestinationHouse(scene);
}
