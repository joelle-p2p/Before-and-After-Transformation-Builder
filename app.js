const state = {
  before: null,
  after: null,
  drag: {
    active: false,
    mode: "image",
    imageKey: "before",
    startPointerX: 0,
    startPointerY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
    layout: null,
  },
};

const defaults = {
  orientation: "horizontal",
  outputSize: "square",
  dividerWidth: 4,
  splitPosition: 50,
  padding: 28,
  showLabels: true,
  beforeLabel: "Before",
  afterLabel: "After",
  beforeZoom: 1,
  beforeOffsetX: 0,
  beforeOffsetY: 0,
  afterZoom: 1,
  afterOffsetX: 0,
  afterOffsetY: 0,
};

const sizePresets = {
  square: { width: 1400, height: 1400 },
  portrait: { width: 1440, height: 1800 },
  landscape: { width: 1920, height: 1080 },
};

const elements = {
  beforeInput: document.getElementById("before-input"),
  afterInput: document.getElementById("after-input"),
  orientation: document.getElementById("orientation"),
  outputSize: document.getElementById("output-size"),
  dividerWidth: document.getElementById("divider-width"),
  splitPosition: document.getElementById("split-position"),
  padding: document.getElementById("padding"),
  showLabels: document.getElementById("show-labels"),
  beforeLabel: document.getElementById("before-label"),
  afterLabel: document.getElementById("after-label"),
  activeImage: document.getElementById("active-image"),
  beforeZoom: document.getElementById("before-zoom"),
  beforeOffsetX: document.getElementById("before-offset-x"),
  beforeOffsetY: document.getElementById("before-offset-y"),
  afterZoom: document.getElementById("after-zoom"),
  afterOffsetX: document.getElementById("after-offset-x"),
  afterOffsetY: document.getElementById("after-offset-y"),
  downloadButton: document.getElementById("download-button"),
  resetButton: document.getElementById("reset-button"),
  resetFramingButton: document.getElementById("reset-framing-button"),
  canvas: document.getElementById("preview-canvas"),
  emptyState: document.getElementById("empty-state"),
};

const ctx = elements.canvas.getContext("2d");

function initialize() {
  bindUploads();
  bindControls();
  bindCanvasDragging();
  resetControls();
  render();
}

function bindUploads() {
  elements.beforeInput.addEventListener("change", (event) => {
    loadImage(event.target.files[0], "before");
  });

  elements.afterInput.addEventListener("change", (event) => {
    loadImage(event.target.files[0], "after");
  });

  document.querySelectorAll(".upload-card").forEach((card) => {
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      card.classList.add("drag-over");
    });

    card.addEventListener("dragleave", () => {
      card.classList.remove("drag-over");
    });

    card.addEventListener("drop", (event) => {
      event.preventDefault();
      card.classList.remove("drag-over");
      const input = card.querySelector("input");
      const file = event.dataTransfer?.files?.[0];
      if (input && file) {
        loadImage(file, input.id === "before-input" ? "before" : "after");
      }
    });
  });
}

function bindControls() {
  [
    elements.orientation,
    elements.outputSize,
    elements.dividerWidth,
    elements.splitPosition,
    elements.padding,
    elements.showLabels,
    elements.beforeLabel,
    elements.afterLabel,
    elements.activeImage,
    elements.beforeZoom,
    elements.beforeOffsetX,
    elements.beforeOffsetY,
    elements.afterZoom,
    elements.afterOffsetX,
    elements.afterOffsetY,
  ].forEach((control) => {
    control.addEventListener("input", () => {
      updateFieldValues();
      render();
    });
  });

  elements.downloadButton.addEventListener("click", downloadComposite);
  elements.resetButton.addEventListener("click", () => {
    resetControls();
    render();
  });
  elements.resetFramingButton.addEventListener("click", () => {
    resetFramingControls();
    render();
  });
}

function bindCanvasDragging() {
  elements.canvas.addEventListener("pointerdown", handlePointerDown);
  elements.canvas.addEventListener("pointermove", handlePointerMove);
  elements.canvas.addEventListener("pointerup", stopDragging);
  elements.canvas.addEventListener("pointerleave", stopDragging);
  elements.canvas.addEventListener("pointercancel", stopDragging);
}

function resetControls() {
  elements.orientation.value = defaults.orientation;
  elements.outputSize.value = defaults.outputSize;
  elements.dividerWidth.value = String(defaults.dividerWidth);
  elements.splitPosition.value = String(defaults.splitPosition);
  elements.padding.value = String(defaults.padding);
  elements.showLabels.checked = defaults.showLabels;
  elements.beforeLabel.value = defaults.beforeLabel;
  elements.afterLabel.value = defaults.afterLabel;
  elements.activeImage.value = "before";
  resetFramingControls();
  updateFieldValues();
}

function resetFramingControls() {
  elements.beforeZoom.value = String(defaults.beforeZoom);
  elements.beforeOffsetX.value = String(defaults.beforeOffsetX);
  elements.beforeOffsetY.value = String(defaults.beforeOffsetY);
  elements.afterZoom.value = String(defaults.afterZoom);
  elements.afterOffsetX.value = String(defaults.afterOffsetX);
  elements.afterOffsetY.value = String(defaults.afterOffsetY);
  updateFieldValues();
}

function updateFieldValues() {
  document.querySelector('[data-value-for="divider-width"]').textContent =
    `${elements.dividerWidth.value} px`;
  document.querySelector('[data-value-for="split-position"]').textContent =
    `${elements.splitPosition.value}%`;
  document.querySelector('[data-value-for="padding"]').textContent =
    `${elements.padding.value} px`;
  document.querySelector('[data-value-for="before-zoom"]').textContent =
    `${Number(elements.beforeZoom.value).toFixed(2)}x`;
  document.querySelector('[data-value-for="before-offset-x"]').textContent =
    `${elements.beforeOffsetX.value}%`;
  document.querySelector('[data-value-for="before-offset-y"]').textContent =
    `${elements.beforeOffsetY.value}%`;
  document.querySelector('[data-value-for="after-zoom"]').textContent =
    `${Number(elements.afterZoom.value).toFixed(2)}x`;
  document.querySelector('[data-value-for="after-offset-x"]').textContent =
    `${elements.afterOffsetX.value}%`;
  document.querySelector('[data-value-for="after-offset-y"]').textContent =
    `${elements.afterOffsetY.value}%`;
}

function loadImage(file, key) {
  if (!file || !file.type.startsWith("image/")) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const image = new Image();
    image.onload = () => {
      state[key] = {
        fileName: file.name.replace(/\.[^.]+$/, ""),
        image,
      };
      render();
    };
    image.src = String(reader.result);
  };
  reader.readAsDataURL(file);
}

function render() {
  const preset = sizePresets[elements.outputSize.value];
  elements.canvas.width = preset.width;
  elements.canvas.height = preset.height;

  const background = ctx.createLinearGradient(0, 0, preset.width, preset.height);
  background.addColorStop(0, "#fbf7f2");
  background.addColorStop(1, "#efe2d3");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, preset.width, preset.height);

  ctx.fillStyle = "rgba(255,255,255,0.7)";
  roundRect(ctx, 24, 24, preset.width - 48, preset.height - 48, 34);
  ctx.fill();

  const hasImages = Boolean(state.before && state.after);
  elements.emptyState.classList.toggle("hidden", hasImages);
  elements.downloadButton.disabled = !hasImages;

  if (!hasImages) {
    return;
  }

  const padding = Number(elements.padding.value);
  const dividerWidth = Number(elements.dividerWidth.value);
  const frameX = padding + 24;
  const frameY = padding + 24;
  const frameWidth = preset.width - frameX * 2;
  const frameHeight = preset.height - frameY * 2;
  const horizontal = elements.orientation.value === "horizontal";

  state.drag.layout = getLayoutRects(
    frameX,
    frameY,
    frameWidth,
    frameHeight,
    dividerWidth,
    horizontal,
    Number(elements.splitPosition.value) / 100
  );

  ctx.save();
  roundRect(ctx, frameX, frameY, frameWidth, frameHeight, 28);
  ctx.clip();

  drawCoverImage(state.before.image, state.drag.layout.before, {
    zoom: Number(elements.beforeZoom.value),
    offsetXPercent: Number(elements.beforeOffsetX.value),
    offsetYPercent: Number(elements.beforeOffsetY.value),
  });

  drawCoverImage(state.after.image, state.drag.layout.after, {
    zoom: Number(elements.afterZoom.value),
    offsetXPercent: Number(elements.afterOffsetX.value),
    offsetYPercent: Number(elements.afterOffsetY.value),
  });

  drawDivider(state.drag.layout.divider);

  if (elements.showLabels.checked) {
    drawLabel(elements.beforeLabel.value, state.drag.layout.before.x + 28, state.drag.layout.before.y + 26);
    drawLabel(elements.afterLabel.value, state.drag.layout.after.x + 28, state.drag.layout.after.y + 26);
  }

  ctx.restore();
}

function getLayoutRects(frameX, frameY, frameWidth, frameHeight, dividerWidth, horizontal, splitRatio) {
  if (horizontal) {
    const usableWidth = frameWidth - dividerWidth;
    const beforeWidth = usableWidth * splitRatio;
    const afterWidth = usableWidth - beforeWidth;
    return {
      before: { x: frameX, y: frameY, width: beforeWidth, height: frameHeight },
      after: {
        x: frameX + beforeWidth + dividerWidth,
        y: frameY,
        width: afterWidth,
        height: frameHeight,
      },
      divider: {
        x: frameX + beforeWidth,
        y: frameY,
        width: dividerWidth,
        height: frameHeight,
      },
    };
  }

  const usableHeight = frameHeight - dividerWidth;
  const beforeHeight = usableHeight * splitRatio;
  const afterHeight = usableHeight - beforeHeight;
  return {
    before: { x: frameX, y: frameY, width: frameWidth, height: beforeHeight },
    after: {
      x: frameX,
      y: frameY + beforeHeight + dividerWidth,
      width: frameWidth,
      height: afterHeight,
    },
    divider: {
      x: frameX,
      y: frameY + beforeHeight,
      width: frameWidth,
      height: dividerWidth,
    },
  };
}

function drawCoverImage(image, rect, filters) {
  const zoom = filters.zoom ?? 1;
  const baseScale = Math.max(rect.width / image.width, rect.height / image.height);
  const scale = baseScale * zoom;
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  const maxShiftX = Math.max(0, (drawWidth - rect.width) / 2);
  const maxShiftY = Math.max(0, (drawHeight - rect.height) / 2);
  const normalizedOffsetX = (filters.offsetXPercent ?? 0) / 100;
  const normalizedOffsetY = (filters.offsetYPercent ?? 0) / 100;
  const offsetX = rect.x + (rect.width - drawWidth) / 2 - maxShiftX * normalizedOffsetX;
  const offsetY = rect.y + (rect.height - drawHeight) / 2 - maxShiftY * normalizedOffsetY;

  ctx.save();
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 0);
  ctx.clip();
  ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
  ctx.restore();
}

function drawDivider(dividerRect) {
  if (dividerRect.width <= 0 || dividerRect.height <= 0) {
    return;
  }

  ctx.save();
  const gradient = ctx.createLinearGradient(
    dividerRect.x,
    dividerRect.y,
    dividerRect.x + dividerRect.width,
    dividerRect.y + dividerRect.height
  );
  gradient.addColorStop(0, "rgba(255,255,255,0.95)");
  gradient.addColorStop(1, "rgba(205,185,164,0.9)");
  ctx.fillStyle = gradient;
  ctx.fillRect(dividerRect.x, dividerRect.y, dividerRect.width, dividerRect.height);
  ctx.restore();
}

function drawLabel(label, x, y) {
  if (!label.trim()) {
    return;
  }

  const text = label.trim();
  ctx.save();
  ctx.font = "600 34px Instrument Sans";
  const metrics = ctx.measureText(text);
  const pillWidth = metrics.width + 34;
  const pillHeight = 54;

  ctx.fillStyle = "rgba(255,255,255,0.82)";
  roundRect(ctx, x, y, pillWidth, pillHeight, 999);
  ctx.fill();

  ctx.fillStyle = "#2f241a";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 17, y + pillHeight / 2 + 1);
  ctx.restore();
}

function roundRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function downloadComposite() {
  if (!state.before || !state.after) {
    return;
  }

  const beforeName = state.before.fileName || "before";
  const afterName = state.after.fileName || "after";
  const link = document.createElement("a");
  link.download = `${beforeName}-to-${afterName}-transformation.png`;
  link.href = elements.canvas.toDataURL("image/png");
  link.click();
}

function handlePointerDown(event) {
  if (!state.before || !state.after || !state.drag.layout) {
    return;
  }

  const pointer = getCanvasPointerPosition(event);
  const divider = state.drag.layout.divider;

  if (isNearDivider(pointer, divider)) {
    state.drag.active = true;
    state.drag.mode = "divider";
    elements.canvas.classList.add("dragging-divider");
    elements.canvas.setPointerCapture(event.pointerId);
    return;
  }

  const imageKey = getImageKeyAtPointer(pointer);
  if (!imageKey) {
    return;
  }

  state.drag.active = true;
  state.drag.mode = "image";
  state.drag.imageKey = imageKey;
  elements.activeImage.value = imageKey;
  state.drag.startPointerX = pointer.x;
  state.drag.startPointerY = pointer.y;
  state.drag.startOffsetX = Number(getOffsetControl(imageKey, "x").value);
  state.drag.startOffsetY = Number(getOffsetControl(imageKey, "y").value);
  elements.canvas.classList.add("dragging");
  elements.canvas.setPointerCapture(event.pointerId);
}

function handlePointerMove(event) {
  if (!state.drag.active || !state.drag.layout) {
    return;
  }

  const pointer = getCanvasPointerPosition(event);

  if (state.drag.mode === "divider") {
    updateDividerPosition(pointer);
    return;
  }

  const segment = state.drag.layout[state.drag.imageKey];
  const image = state[state.drag.imageKey]?.image;
  if (!image || !segment) {
    return;
  }

  const zoom = Number(getZoomControl(state.drag.imageKey).value);
  const baseScale = Math.max(segment.width / image.width, segment.height / image.height);
  const scale = baseScale * zoom;
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  const maxShiftX = Math.max(1, (drawWidth - segment.width) / 2);
  const maxShiftY = Math.max(1, (drawHeight - segment.height) / 2);
  const deltaX = pointer.x - state.drag.startPointerX;
  const deltaY = pointer.y - state.drag.startPointerY;

  const nextOffsetX = clamp(state.drag.startOffsetX - (deltaX / maxShiftX) * 100, -100, 100);
  const nextOffsetY = clamp(state.drag.startOffsetY - (deltaY / maxShiftY) * 100, -100, 100);

  getOffsetControl(state.drag.imageKey, "x").value = String(Math.round(nextOffsetX));
  getOffsetControl(state.drag.imageKey, "y").value = String(Math.round(nextOffsetY));
  updateFieldValues();
  render();
}

function stopDragging(event) {
  if (!state.drag.active) {
    return;
  }

  state.drag.active = false;
  state.drag.mode = "image";
  elements.canvas.classList.remove("dragging");
  elements.canvas.classList.remove("dragging-divider");
  if (event?.pointerId !== undefined && elements.canvas.hasPointerCapture(event.pointerId)) {
    elements.canvas.releasePointerCapture(event.pointerId);
  }
}

function updateDividerPosition(pointer) {
  const horizontal = elements.orientation.value === "horizontal";
  const frameStart = horizontal ? state.drag.layout.before.x : state.drag.layout.before.y;
  const frameSize = horizontal
    ? state.drag.layout.before.width + state.drag.layout.after.width + state.drag.layout.divider.width
    : state.drag.layout.before.height + state.drag.layout.after.height + state.drag.layout.divider.height;
  const dividerWidth = Number(elements.dividerWidth.value);
  const usableSize = Math.max(1, frameSize - dividerWidth);
  const pointerPosition = horizontal ? pointer.x : pointer.y;
  const ratio = clamp((pointerPosition - frameStart) / usableSize, 0.25, 0.75);

  elements.splitPosition.value = String(Math.round(ratio * 100));
  updateFieldValues();
  render();
}

function getCanvasPointerPosition(event) {
  const bounds = elements.canvas.getBoundingClientRect();
  const scaleX = elements.canvas.width / bounds.width;
  const scaleY = elements.canvas.height / bounds.height;
  return {
    x: (event.clientX - bounds.left) * scaleX,
    y: (event.clientY - bounds.top) * scaleY,
  };
}

function pointInsideRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

function isNearDivider(pointer, dividerRect) {
  const threshold = 24;
  return (
    pointer.x >= dividerRect.x - threshold &&
    pointer.x <= dividerRect.x + dividerRect.width + threshold &&
    pointer.y >= dividerRect.y - threshold &&
    pointer.y <= dividerRect.y + dividerRect.height + threshold
  );
}

function getImageKeyAtPointer(pointer) {
  if (pointInsideRect(pointer.x, pointer.y, state.drag.layout.before)) {
    return "before";
  }

  if (pointInsideRect(pointer.x, pointer.y, state.drag.layout.after)) {
    return "after";
  }

  return null;
}

function getOffsetControl(imageKey, axis) {
  if (imageKey === "before") {
    return axis === "x" ? elements.beforeOffsetX : elements.beforeOffsetY;
  }

  return axis === "x" ? elements.afterOffsetX : elements.afterOffsetY;
}

function getZoomControl(imageKey) {
  return imageKey === "before" ? elements.beforeZoom : elements.afterZoom;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

initialize();
