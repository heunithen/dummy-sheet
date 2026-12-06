<script lang="ts">
  import { onMount } from 'svelte';
  import cityMapImage from '../../CIUDAD DE ANTIGUA.WEBP';

  let mapFrame: HTMLDivElement;
  let zoomLevel = 1;
  let offsetX = 0;
  let offsetY = 0;
  let dragging = false;
  let lastPointer = { x: 0, y: 0 };

  $: imageTransform = `translate(${offsetX}px, ${offsetY}px) scale(${zoomLevel})`;

  function zoom(factor: number) {
    zoomLevel = Math.min(5, Math.max(0.5, zoomLevel * factor));
    if (zoomLevel === 1) {
      offsetX = 0;
      offsetY = 0;
    }
  }

  function resetView() {
    zoomLevel = 1;
    offsetX = 0;
    offsetY = 0;
  }

  function handleWheel(event: WheelEvent) {
    event.preventDefault();
    zoom(event.deltaY < 0 ? 1.12 : 0.89);
  }

  function pointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    dragging = true;
    lastPointer = { x: event.clientX, y: event.clientY };
    mapFrame.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: PointerEvent) {
    if (!dragging) return;
    offsetX += event.clientX - lastPointer.x;
    offsetY += event.clientY - lastPointer.y;
    lastPointer = { x: event.clientX, y: event.clientY };
  }

  function pointerUp() {
    dragging = false;
  }

  onMount(() => {
    mapFrame.addEventListener('wheel', handleWheel, { passive: false });
    return () => mapFrame?.removeEventListener('wheel', handleWheel);
  });
</script>

<section class="city-map-panel">
  <header class="city-map-heading">
    <div>
      <div class="eyebrow">CARTOGRAFÍA DE LA CIUDAD</div>
      <h1>Ciudad de Antigua</h1>
      <p>Mapa general de la ciudad.</p>
    </div>
    <div class="map-actions">
      <button type="button" class="secondary" aria-label="Acercar mapa" on:click={() => zoom(1.25)}>＋</button>
      <button type="button" class="secondary" aria-label="Alejar mapa" on:click={() => zoom(0.8)}>−</button>
      <button type="button" class="secondary" on:click={resetView}>Vista completa</button>
    </div>
  </header>

  <div
    class:dragging
    class="city-map-frame"
    bind:this={mapFrame}
    on:pointerdown={pointerDown}
    on:pointermove={pointerMove}
    on:pointerup={pointerUp}
    on:pointercancel={pointerUp}
    on:lostpointercapture={pointerUp}
  >
    <img
      class="city-map-image"
      src={cityMapImage}
      alt="Mapa ilustrado de la Ciudad de Antigua"
      draggable="false"
      style:transform={imageTransform}
    />
    <div class="map-compass" aria-hidden="true">N<span>▲</span></div>
    <div class="map-scale">CIUDAD DE ANTIGUA · CARTOGRAFÍA</div>
  </div>
</section>

<style>
  .city-map-panel { display:grid; gap:1rem; }
  .city-map-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; }
  .city-map-heading h1 { margin:.2rem 0; font-family:Georgia,serif; letter-spacing:.025em; }
  .city-map-heading p { margin:.25rem 0; color:#aaa; }
  .map-actions { display:flex; gap:.45rem; flex-wrap:wrap; }
  .map-actions button { min-width:42px; }
  .city-map-frame {
    position:relative;
    width:100%;
    height:calc(100vh - 190px);
    min-height:540px;
    overflow:hidden;
    border:1px solid #75674e;
    border-radius:8px;
    background:#d9cba7;
    box-shadow:0 8px 28px #0005;
    cursor:grab;
    touch-action:none;
    user-select:none;
  }
  .city-map-frame.dragging { cursor:grabbing; }
  .city-map-image {
    position:absolute;
    inset:0;
    display:block;
    width:100%;
    height:100%;
    object-fit:contain;
    transform-origin:center center;
    pointer-events:none;
    will-change:transform;
  }
  .map-compass {
    position:absolute;
    top:16px;
    right:18px;
    display:grid;
    justify-items:center;
    gap:0;
    width:34px;
    padding:5px 0;
    color:#423827;
    border:1px solid #77684d;
    border-radius:3px;
    background:#e5d8b9d9;
    font:700 .72rem Georgia,serif;
    pointer-events:none;
  }
  .map-compass span { font-size:1rem; line-height:1; }
  .map-scale {
    position:absolute;
    right:12px;
    bottom:10px;
    padding:4px 7px;
    color:#514633;
    border:1px solid #887957;
    background:#e4d7b8d9;
    font:700 .62rem Georgia,serif;
    letter-spacing:.12em;
    pointer-events:none;
  }
  @media(max-width:760px) {
    .city-map-heading { flex-wrap:wrap; }
    .city-map-frame { height:calc(100vh - 220px); min-height:420px; }
  }
</style>
