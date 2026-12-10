import OBR, { buildLabel } from "@owlbear-rodeo/sdk";

const ID = "com.heunithen.dummysheet-mimprov/scene-clock";
const CLOCK_KEY = `${ID}/data`;
const LABEL_NAME = "MIMPROV · Reloj de conflicto";
const ICON = "/icon.svg";

type ClockData = {
  filled: number;
  segments: number;
  risk: number;
};

function readClock(item: any): ClockData | undefined {
  const value = item?.metadata?.[CLOCK_KEY] as ClockData | undefined;
  if (!value || !Number.isFinite(value.segments) || !Number.isFinite(value.filled) || !Number.isFinite(value.risk)) return undefined;
  return {
    segments: Math.max(2, Math.floor(value.segments)),
    filled: Math.max(0, Math.min(Math.floor(value.filled), Math.floor(value.segments))),
    risk: Math.max(1, Math.min(3, Math.floor(value.risk))),
  };
}

function clockText(clock: ClockData): string {
  const marks = Array.from({ length: clock.segments }, (_, index) => index < clock.filled ? "●" : "○").join(" ");
  return `RELOJ  ${clock.filled}/${clock.segments}   ${marks}\nRIESGO  ${clock.risk}`;
}

async function renderClock(token: any, clock: ClockData) {
  const labels = await OBR.scene.items.getItems(
    (item: any) => item.attachedTo === token.id && item.name === LABEL_NAME
  );

  if (labels.length) {
    await OBR.scene.items.updateItems(labels, (items: any[]) => {
      items[0].text.plainText = clockText(clock);
      items[0].position = { x: token.position.x, y: token.position.y - 72 };
    });
    if (labels.length > 1) {
      await OBR.scene.items.deleteItems(labels.slice(1).map((item: any) => item.id));
    }
    return;
  }

  const label = buildLabel()
    .name(LABEL_NAME)
    .plainText(clockText(clock))
    .fontSize(16)
    .fontWeight(700)
    .textAlign("CENTER")
    .backgroundColor("#17151d")
    .backgroundOpacity(0.94)
    .cornerRadius(8)
    .padding(8)
    .position({ x: token.position.x, y: token.position.y - 72 })
    .attachedTo(token.id)
    .disableHit(true)
    .disableAttachmentBehavior(["ROTATION"])
    .layer("TEXT")
    .build();

  await OBR.scene.items.addItems([label]);
}

async function updateSelected(items: any[], change: (clock: ClockData) => ClockData | null) {
  for (const selected of items) {
    const [token] = await OBR.scene.items.getItems([selected.id]);
    if (!token) continue;
    const current = readClock(token);
    if (!current) continue;
    const next = change(current);
    if (!next) continue;

    const normalized: ClockData = {
      segments: Math.max(2, Math.min(24, Math.floor(next.segments))),
      filled: Math.max(0, Math.min(Math.floor(next.filled), Math.floor(next.segments))),
      risk: Math.max(1, Math.min(3, Math.floor(next.risk))),
    };

    await OBR.scene.items.updateItems([token.id], (draft: any[]) => {
      draft[0].metadata[CLOCK_KEY] = normalized;
    });
    const [updated] = await OBR.scene.items.getItems([token.id]);
    if (updated) await renderClock(updated, normalized);
  }
}

function menu(id: string, label: string, hasClock: boolean, onClick: (items: any[]) => Promise<void>) {
  OBR.contextMenu.create({
    id: `${ID}/${id}`,
    roles: ["GM"],
    icons: [{
      icon: ICON,
      label,
      filter: {
        every: [
          { key: "layer", value: "CHARACTER" },
          { key: ["metadata", CLOCK_KEY], value: hasClock ? undefined : undefined },
        ],
      },
    }],
    onClick: async (context) => onClick(context.items),
  });
}

export function setupSceneClocks() {
  OBR.onReady(async () => {
    const characterFilter = { key: "layer", value: "CHARACTER" };
    const hasClockFilter = { key: ["metadata", CLOCK_KEY], value: undefined };

    await OBR.contextMenu.create({
      id: `${ID}/create`,
      roles: ["GM"],
      icons: [{
        icon: ICON,
        label: "Crear reloj MIMPROV (2 segmentos)",
        filter: { every: [characterFilter, hasClockFilter] },
      }],
      onClick: async ({ items }) => {
        await updateSelected(items, () => ({ filled: 0, segments: 2, risk: 1 }));
        for (const selected of items) {
          const [token] = await OBR.scene.items.getItems([selected.id]);
          if (token) {
            const clock = readClock(token);
            if (clock) await renderClock(token, clock);
          }
        }
      },
    });

    const existing = (item: any) => item.layer === "CHARACTER" && readClock(item) !== undefined;
    const actions: Array<{ id: string; label: string; change: (clock: ClockData) => ClockData }> = [
      { id: "advance", label: "Avanzar reloj (+1)", change: c => ({ ...c, filled: c.filled + 1 }) },
      { id: "retreat", label: "Retroceder reloj (-1)", change: c => ({ ...c, filled: c.filled - 1 }) },
      { id: "grow", label: "Aumentar reloj (+2 segmentos)", change: c => ({ ...c, segments: c.segments + 2 }) },
      { id: "shrink", label: "Reducir reloj (-2 segmentos)", change: c => ({ ...c, segments: Math.max(2, c.segments - 2), filled: Math.min(c.filled, Math.max(2, c.segments - 2)) }) },
      { id: "risk-up", label: "Aumentar Riesgo (+1)", change: c => ({ ...c, risk: c.risk + 1 }) },
      { id: "risk-down", label: "Reducir Riesgo (-1)", change: c => ({ ...c, risk: c.risk - 1 }) },
    ];

    for (const action of actions) {
      await OBR.contextMenu.create({
        id: `${ID}/${action.id}`,
        roles: ["GM"],
        icons: [{
          icon: ICON,
          label: action.label,
          filter: {
            every: [
              characterFilter,
              { key: ["metadata", CLOCK_KEY], value: (null as any) },
            ],
          },
        }],
        onClick: async ({ items }) => updateSelected(items, action.change),
      });
    }

    await OBR.contextMenu.create({
      id: `${ID}/remove`,
      roles: ["GM"],
      icons: [{
        icon: ICON,
        label: "Eliminar reloj MIMPROV",
        filter: {
          every: [
            characterFilter,
            { key: ["metadata", CLOCK_KEY], value: (null as any) },
          ],
        },
      }],
      onClick: async ({ items }) => {
        for (const selected of items) {
          const [token] = await OBR.scene.items.getItems([selected.id]);
          if (!token) continue;
          const labels = await OBR.scene.items.getItems(
            (item: any) => item.attachedTo === token.id && item.name === LABEL_NAME
          );
          if (labels.length) await OBR.scene.items.deleteItems(labels.map((item: any) => item.id));
          await OBR.scene.items.updateItems([token.id], (draft: any[]) => {
            delete draft[0].metadata[CLOCK_KEY];
          });
        }
      },
    });

    // Keep the visual indicator aligned if a token is moved or its clock is changed elsewhere.
    OBR.scene.items.onChange(async (sceneItems) => {
      const tokens = sceneItems.filter((item: any) => existing(item));
      for (const token of tokens) {
        const clock = readClock(token);
        if (clock) {
          const labels = sceneItems.filter((item: any) => item.attachedTo === token.id && item.name === LABEL_NAME);
          if (labels.length && (labels[0].position.x !== token.position.x || labels[0].position.y !== token.position.y - 72)) {
            await OBR.scene.items.updateItems([labels[0].id], (draft: any[]) => {
              draft[0].position = { x: token.position.x, y: token.position.y - 72 };
            });
          }
        }
      }
    });
  });
}
