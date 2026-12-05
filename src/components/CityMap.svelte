<script lang="ts">
  import { onMount } from 'svelte';
  import cityMapSvg from '../assets/antigua.svg?raw';

  let mapHost: HTMLDivElement;
  let svgElement: SVGSVGElement;
  const initialView = { x: -6458.19, y: -6979.92, w: 13013.55, h: 13865.44 };
  let view = { ...initialView };
  const layers = [
    { id: 'earth', label: 'Terreno' },
    { id: 'water', label: 'Agua' },
    { id: 'rivers', label: 'Ríos' },
    { id: 'roads', label: 'Caminos' },
    { id: 'walls', label: 'Murallas' },
    { id: 'planks', label: 'Pasarelas' },
    { id: 'buildings', label: 'Edificios' },
    { id: 'prisms', label: 'Torres' },
    { id: 'squares', label: 'Plazas' },
    { id: 'greens', label: 'Zonas verdes' },
    { id: 'fields', label: 'Campos' },
    { id: 'trees', label: 'Árboles' },
    { id: 'districts', label: 'Límites y nombres de distritos' }
  ];
  let visible: Record<string, boolean> = Object.fromEntries(layers.map(layer => [layer.id, true]));
  let dragging = false;
  let lastPointer = { x: 0, y: 0 };

  function applyView() {
    if (svgElement) svgElement.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
  }

  function setLayer(id: string, enabled: boolean) {
    visible[id] = enabled;
    if (!svgElement) return;
    const group = svgElement.querySelector(`#layer-${id}`);
    if (group) (group as SVGGElement).style.display = enabled ? '' : 'none';
    if (id === 'districts') {
      const labels = svgElement.querySelector('#layer-district-labels');
      if (labels) (labels as SVGGElement).style.display = enabled ? '' : 'none';
    }
    visible = { ...visible };
  }

  function zoom(factor: number, clientX?: number, clientY?: number) {
    if (!svgElement) return;
    const rect = svgElement.getBoundingClientRect();
    const px = clientX === undefined ? 0.5 : (clientX - rect.left) / rect.width;
    const py = clientY === undefined ? 0.5 : (clientY - rect.top) / rect.height;
    const nextW = Math.min(initialView.w * 5, Math.max(initialView.w * 0.018, view.w * factor));
    const nextH = nextW * (initialView.h / initialView.w);
    view = {
      x: view.x + (view.w - nextW) * px,
      y: view.y + (view.h - nextH) * py,
      w: nextW,
      h: nextH
    };
    applyView();
  }

  function resetView() {
    view = { ...initialView };
    applyView();
  }

  function handleWheel(event: WheelEvent) {
    event.preventDefault();
    zoom(event.deltaY < 0 ? 0.84 : 1.19, event.clientX, event.clientY);
  }

  function pointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    dragging = true;
    lastPointer = { x: event.clientX, y: event.clientY };
    svgElement.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: PointerEvent) {
    if (!dragging) return;
    const rect = svgElement.getBoundingClientRect();
    const dx = (event.clientX - lastPointer.x) / rect.width * view.w;
    const dy = (event.clientY - lastPointer.y) / rect.height * view.h;
    lastPointer = { x: event.clientX, y: event.clientY };
    view = { ...view, x: view.x - dx, y: view.y - dy };
    applyView();
  }

  function pointerUp() { dragging = false; }

  onMount(() => {
    svgElement = mapHost.querySelector('svg') as SVGSVGElement;
    if (!svgElement) return;
    svgElement.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svgElement.style.width = '100%';
    svgElement.style.height = '100%';
    svgElement.style.display = 'block';
    svgElement.style.touchAction = 'none';
    svgElement.style.cursor = 'grab';
    svgElement.addEventListener('wheel', handleWheel, { passive: false });
    svgElement.addEventListener('pointerdown', pointerDown);
    svgElement.addEventListener('pointermove', pointerMove);
    svgElement.addEventListener('pointerup', pointerUp);
    svgElement.addEventListener('pointercancel', pointerUp);
    applyView();
    return () => {
      svgElement?.removeEventListener('wheel', handleWheel);
      svgElement?.removeEventListener('pointerdown', pointerDown);
      svgElement?.removeEventListener('pointermove', pointerMove);
      svgElement?.removeEventListener('pointerup', pointerUp);
      svgElement?.removeEventListener('pointercancel', pointerUp);
    };
  });
</script>

<section class="city-map-panel">
  <header class="city-map-heading">
    <div>
      <div class="eyebrow">CARTOGRAFÍA DE LA CIUDAD</div>
      <h1>Ciudad de Antigua</h1>
      <p>Plano general de la ciudad y sus catorce distritos.</p>
    </div>
    <div class="map-actions">
      <button type="button" class="secondary" on:click={() => zoom(0.78)}>＋</button>
      <button type="button" class="secondary" on:click={() => zoom(1.28)}>−</button>
      <button type="button" class="secondary" on:click={resetView}>Vista completa</button>
    </div>
  </header>

  <div class="city-map-layout">
    <aside class="city-map-layers">
      <h2>Capas del mapa</h2>
      {#each layers as layer (layer.id)}
        <label>
          <input type="checkbox" checked={visible[layer.id]} on:change={(event) => setLayer(layer.id, event.currentTarget.checked)} />
          <span>{layer.label}</span>
        </label>
      {/each}
      <div class="map-help">Arrastra el mapa para desplazarte. Usa la rueda del ratón o los botones para acercar y alejar.</div>
    </aside>
    <div class="city-map-frame" bind:this={mapHost}>
      {@html cityMapSvg}
      <div class="map-compass" aria-hidden="true">N<span>▲</span></div>
      <div class="map-scale">CIUDAD DE ANTIGUA · CARTOGRAFÍA</div>
    </div>
  </div>
</section>

<style>
  .city-map-panel { display:grid; gap:1rem; }
  .city-map-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; }
  .city-map-heading h1 { margin:.2rem 0; font-family:Georgia,serif; letter-spacing:.025em; }
  .city-map-heading p { margin:.25rem 0; color:#aaa; }
  .map-actions { display:flex; gap:.45rem; flex-wrap:wrap; }
  .map-actions button { min-width:42px; }
  .city-map-layout { display:grid; grid-template-columns:220px minmax(0,1fr); gap:1rem; min-height:68vh; }
  .city-map-layers { align-self:start; padding:1rem; border:1px solid #49443a; border-radius:9px; background:#202226; }
  .city-map-layers h2 { margin:0 0 .9rem; color:#e5d7b6; font-family:Georgia,serif; font-size:1.08rem; }
  .city-map-layers label { display:flex; align-items:flex-start; gap:.55rem; margin:.68rem 0; color:#ddd4c1; font-size:.88rem; line-height:1.3; cursor:pointer; }
  .city-map-layers input { width:auto; margin-top:.12rem; accent-color:#b89a62; }
  .map-help { border-top:1px solid #49443a; margin-top:1rem; padding-top:.8rem; color:#aaa18f; font-size:.78rem; line-height:1.45; }
  .city-map-frame { position:relative; min-width:0; height:70vh; min-height:540px; overflow:hidden; border:1px solid #75674e; border-radius:8px; background:#d9cba7; box-shadow:0 8px 28px #0005; }
  .city-map-frame :global(svg) { width:100%; height:100%; }
  .map-compass { position:absolute; top:16px; right:18px; display:grid; justify-items:center; gap:0; width:34px; padding:5px 0; color:#423827; border:1px solid #77684d; border-radius:3px; background:#e5d8b9d9; font:700 .72rem Georgia,serif; pointer-events:none; }
  .map-compass span { font-size:1rem; line-height:1; }
  .map-scale { position:absolute; right:12px; bottom:10px; padding:4px 7px; color:#514633; border:1px solid #887957; background:#e4d7b8d9; font:700 .62rem Georgia,serif; letter-spacing:.12em; pointer-events:none; }
  @media(max-width:760px) {
    .city-map-layout { grid-template-columns:1fr; }
    .city-map-layers { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.2rem .7rem; }
    .city-map-layers h2,.map-help { grid-column:1/-1; }
    .city-map-heading { flex-wrap:wrap; }
    .city-map-frame { height:60vh; min-height:420px; }
  }
</style>
