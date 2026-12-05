<script lang="ts">
  import cityMap from '../../Antigua.json';

  const mapData: any = cityMap;
  const layerNames: Record<string, string> = {
    earth: 'Terreno', water: 'Agua', rivers: 'Ríos', roads: 'Caminos',
    walls: 'Murallas', planks: 'Pasarelas', buildings: 'Edificios',
    prisms: 'Torres', squares: 'Plazas', greens: 'Zonas verdes',
    fields: 'Campos', trees: 'Árboles', districts: 'Distritos'
  };
  const colors: Record<string, string> = {
    earth: '#b8a47d', water: '#668d9a', rivers: '#668d9a',
    roads: '#776c5d', walls: '#4d4944', planks: '#8a7256',
    buildings: '#8e8170', prisms: '#6f6256', squares: '#b5a78b',
    greens: '#74846a', fields: '#9b9a69', trees: '#536b4c',
    districts: '#d5bd82'
  };
  const layers = (mapData.features as any[]).filter((f) => f.id !== 'values');
  const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };

  function collectPoints(value: any): void {
    if (!Array.isArray(value)) return;
    if (value.length >= 2 && typeof value[0] === 'number' && typeof value[1] === 'number') {
      bounds.minX = Math.min(bounds.minX, value[0]);
      bounds.maxX = Math.max(bounds.maxX, value[0]);
      bounds.minY = Math.min(bounds.minY, value[1]);
      bounds.maxY = Math.max(bounds.maxY, value[1]);
      return;
    }
    value.forEach(collectPoints);
  }
  layers.forEach((layer) => {
    if (layer.coordinates) collectPoints(layer.coordinates);
    if (layer.geometries) layer.geometries.forEach((geometry: any) => collectPoints(geometry.coordinates));
  });
  const mapWidth = bounds.maxX - bounds.minX;
  const mapHeight = bounds.maxY - bounds.minY;
  let view = { x: bounds.minX, y: bounds.minY, w: mapWidth, h: mapHeight };
  let visible: Record<string, boolean> = Object.fromEntries(layers.map((layer) => [layer.id, true]));
  let dragging = false;
  let dragStart = { x: 0, y: 0, viewX: 0, viewY: 0 };

  function ringsToPath(rings: any[]): string {
    return (rings || []).map((ring) => ring.map((point: number[], i: number) =>
      `${i === 0 ? 'M' : 'L'}${point[0]},${point[1]}`
    ).join(' ') + ' Z').join(' ');
  }
  function geometryPath(geometry: any): string {
    if (!geometry) return '';
    if (geometry.type === 'Polygon') return ringsToPath(geometry.coordinates);
    if (geometry.type === 'MultiPolygon') return geometry.coordinates.map(ringsToPath).join(' ');
    if (geometry.type === 'GeometryCollection') return (geometry.geometries || []).map(geometryPath).join(' ');
    return '';
  }
  function labelPoint(geometry: any): { x: number; y: number } | null {
    if (!geometry?.coordinates?.[0]?.length) return null;
    const ring = geometry.coordinates[0];
    const points = ring.slice(0, -1);
    if (!points.length) return null;
    return {
      x: points.reduce((sum: number, p: number[]) => sum + p[0], 0) / points.length,
      y: points.reduce((sum: number, p: number[]) => sum + p[1], 0) / points.length
    };
  }
  function wheel(event: WheelEvent) {
    event.preventDefault();
    const factor = event.deltaY < 0 ? 0.85 : 1.18;
    const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const w = Math.min(mapWidth * 8, Math.max(mapWidth * 0.025, view.w * factor));
    const h = w * (view.h / view.w);
    view = { x: view.x + (view.w - w) * px, y: view.y + (view.h - h) * py, w, h };
  }
  function pointerDown(event: PointerEvent) {
    dragging = true;
    dragStart = { x: event.clientX, y: event.clientY, viewX: view.x, viewY: view.y };
    (event.currentTarget as SVGSVGElement).setPointerCapture(event.pointerId);
  }
  function pointerMove(event: PointerEvent) {
    if (!dragging) return;
    const rect = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
    view = { ...view, x: dragStart.viewX - (event.clientX - dragStart.x) / rect.width * view.w, y: dragStart.viewY - (event.clientY - dragStart.y) / rect.height * view.h };
  }
  function pointerUp() { dragging = false; }
  function resetView() { view = { x: bounds.minX, y: bounds.minY, w: mapWidth, h: mapHeight }; }
</script>

<section class="city-map-panel">
  <header class="city-map-heading">
    <div><div class="eyebrow">CARTOGRAFÍA DE LA CIUDAD</div><h1>{mapData.name || 'Ciudad sin nombre'}</h1><p>Mapa de la ciudad y sus distritos.</p></div>
    <button type="button" class="secondary" on:click={resetView}>Restablecer vista</button>
  </header>
  <div class="city-map-layout">
    <aside class="city-map-layers">
      <h2>Capas</h2>
      {#each layers as layer (layer.id)}
        <label><input type="checkbox" bind:checked={visible[layer.id]} /><span>{layerNames[layer.id] || layer.id}</span></label>
      {/each}
      <p>Arrastra para desplazarte y usa la rueda del ratón para acercar o alejar.</p>
    </aside>
    <div class="city-map-canvas">
      <svg viewBox="{view.x} {view.y} {view.w} {view.h}" preserveAspectRatio="xMidYMid meet"
        on:wheel={wheel} on:pointerdown={pointerDown} on:pointermove={pointerMove}
        on:pointerup={pointerUp} on:pointercancel={pointerUp} role="img" aria-label="Mapa de Ciudad de Antigua">
        <rect x={bounds.minX} y={bounds.minY} width={mapWidth} height={mapHeight} fill="#d0c3a3" />
        {#each layers as layer (layer.id)}
          {#if visible[layer.id]}
            {#if layer.id === 'trees'}
              {#each layer.coordinates as point}
                <circle cx={point[0]} cy={point[1]} r={mapWidth * 0.0014} fill={colors.trees} />
              {/each}
            {:else if layer.id === 'districts'}
              {#each layer.geometries as district (district.name)}
                <path d={geometryPath(district)} fill="none" stroke={colors.districts} stroke-width={mapWidth * 0.0007} stroke-dasharray="{mapWidth * 0.003} {mapWidth * 0.002}" />
                {@const label = labelPoint(district)}
                {#if label}
                  <text x={label.x} y={label.y} text-anchor="middle" dominant-baseline="middle" font-size={mapWidth * 0.006} font-weight="700" fill="#332d25" stroke="#d0c3a3" stroke-width={mapWidth * 0.00035} paint-order="stroke">{district.name}</text>
                {/if}
              {/each}
            {:else}
              <path d={geometryPath(layer)} fill={['earth','buildings','prisms','squares','greens','fields','water'].includes(layer.id) ? colors[layer.id] : 'none'}
                fill-rule="evenodd" stroke={colors[layer.id] || '#554b3d'}
                stroke-width={mapWidth * (layer.id === 'roads' ? 0.0015 : 0.00065)}
                stroke-linecap="round" stroke-linejoin="round" />
            {/if}
          {/if}
        {/each}
        <text x={(bounds.minX + bounds.maxX) / 2} y={bounds.minY + mapHeight * 0.035} text-anchor="middle" font-size={mapWidth * 0.014} font-weight="800" letter-spacing={mapWidth * 0.0015} fill="#29251f" stroke="#d0c3a3" stroke-width={mapWidth * 0.0007} paint-order="stroke">{mapData.name}</text>
      </svg>
    </div>
  </div>
</section>

<style>
  .city-map-panel { display:grid; gap:1rem; }
  .city-map-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; }
  .city-map-heading h1 { margin:.2rem 0; }
  .city-map-heading p { margin:.25rem 0; color:#aaa; }
  .city-map-layout { display:grid; grid-template-columns:190px minmax(0,1fr); gap:1rem; min-height:65vh; }
  .city-map-layers { padding:1rem; border:1px solid #454545; border-radius:9px; background:#202226; }
  .city-map-layers h2 { margin:0 0 .8rem; font-size:1.05rem; }
  .city-map-layers label { display:flex; align-items:center; gap:.55rem; margin:.55rem 0; color:#ddd; font-size:.9rem; }
  .city-map-layers input { width:auto; }
  .city-map-layers p { margin-top:1rem; color:#999; font-size:.78rem; line-height:1.4; }
  .city-map-canvas { min-width:0; min-height:65vh; overflow:hidden; border:1px solid #565047; border-radius:9px; background:#d0c3a3; }
  .city-map-canvas svg { display:block; width:100%; height:65vh; min-height:520px; touch-action:none; cursor:grab; }
  .city-map-canvas svg:active { cursor:grabbing; }
  @media(max-width:760px) { .city-map-layout { grid-template-columns:1fr; } .city-map-layers { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.2rem .7rem; } .city-map-layers h2,.city-map-layers p { grid-column:1/-1; } .city-map-heading { flex-wrap:wrap; } }
</style>
