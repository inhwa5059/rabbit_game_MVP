const HIT_AREA_PADDING_X = 12;

export function createButton(scene, label, onClick) {
  let selected = false;
  let pressedPointerId = null;
  const background = scene.add.rectangle(0, 0, 240, 54, 0xffffff, 0.94)
    .setStrokeStyle(3, 0x65758e)
    .setInteractive({ useHandCursor: true });
  const text = scene.add.text(0, 0, label, {
    fontFamily: 'sans-serif',
    fontSize: '18px',
    color: '#30415f',
    fontStyle: 'bold',
    align: 'center',
  }).setOrigin(0.5);

  background.on('pointerdown', (pointer) => {
    if (pressedPointerId === null) {
      pressedPointerId = pointer.id;
    }
  });
  background.on('pointerup', (pointer) => {
    if (pressedPointerId !== pointer.id) {
      return;
    }

    pressedPointerId = null;
    onClick(pointer);
  });
  background.on('pointerupoutside', (pointer) => {
    if (pressedPointerId === pointer.id) {
      pressedPointerId = null;
    }
  });
  background.on('pointerover', () => background.setFillStyle(selected ? 0xb9dcf5 : 0xe4f1ff, 1));
  background.on('pointerout', () => background.setFillStyle(selected ? 0xcbe8ff : 0xffffff, selected ? 1 : 0.94));

  return {
    background,
    text,
    setLabel(nextLabel) {
      text.setText(nextLabel);
      return this;
    },
    setPosition(x, y) {
      background.setPosition(x, y);
      text.setPosition(x, y);
      return this;
    },
    setSize(width, height) {
      background.setSize(width, height);
      background.input.hitArea
        .setPosition(-HIT_AREA_PADDING_X, 0)
        .setSize(width + HIT_AREA_PADDING_X * 2, height);
      return this;
    },
    setFontSize(size) {
      text.setFontSize(size);
      return this;
    },
    setSelected(isSelected) {
      selected = isSelected;
      background.setFillStyle(selected ? 0xcbe8ff : 0xffffff, selected ? 1 : 0.94);
      background.setStrokeStyle(isSelected ? 4 : 3, isSelected ? 0x397dba : 0x65758e);
      return this;
    },
  };
}

export function drawMenuBackground(scene, skyColor = 0xb9e8ff, groundColor = 0x9bdc9a) {
  const graphics = scene.add.graphics().setScrollFactor(0);
  const layout = ({ width, height }) => {
    graphics.clear();
    graphics.fillStyle(skyColor, 1);
    graphics.fillRect(0, 0, width, height);
    graphics.fillStyle(groundColor, 1);
    graphics.fillRect(0, height * 0.82, width, height * 0.18);
    graphics.fillStyle(0x78c982, 1);
    graphics.fillRect(0, height * 0.82, width, Math.max(5, height * 0.012));
  };
  layout(scene.scale.gameSize);
  return { graphics, layout };
}

export function bindScreenKeys(scene, callback) {
  const handler = (event) => {
    if (event.code === 'Enter' || event.code === 'Space') {
      callback(event);
    }
  };
  scene.input.keyboard.on('keydown', handler);
  scene.events.once('shutdown', () => scene.input.keyboard.off('keydown', handler));
}
