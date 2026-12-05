<script lang="ts">
  export let character: any;
  export let states: string[] = [];
  export let activeStates: string[] = [];
  export let onToggleState: (name: string) => void = () => {};
  export let selectedEquipmentIds: number[] = [];
  export let onToggleEquipment: (id: number) => void = () => {};
  export let conflictActive = false;
  export let effortCoins = 3;
  export let effortMitigation = 0;
  export let onAdjustEffortMitigation: (delta: number) => void = () => {};
  export let spells: any[] = [];
  export let catalogSpells: readonly any[] = [];
  export let selectedSpellId = '';
  export let canAddSpells = false;
  export let magicEnabled = true;
  export let onSelectSpell: (id: string) => void = () => {};
  export let onAddSpell: (spell: any) => void = () => {};
  let showSpellCatalog = false;
  export let traitLabel: (trait: string) => string = (trait) => trait;
  export let equipmentDisplayName: (item: any) => string = (item) => item?.name || '';
  export let traitDescription: (trait: string) => string = () => '';
  export let onEdit: () => void = () => {};
  export let onSaveCharacter: () => void = () => {};
  export let onDeleteSavedCharacter: () => void = () => {};
  export let isSavedInLibrary = false;
  export let showManagementActions = true;
  export let onUploadPortrait: (event: Event) => void = () => {};
  export let onRemovePortrait: () => void = () => {};
  let portraitInput: HTMLInputElement;
  function choosePortrait() { portraitInput?.click(); }
  export let selectedApproach = 'Tenacidad';
  export let approachSelected = false;
  export let selectedTrait = '';
  export let rollModifier: 'normal' | 'advantage' | 'disadvantage' = 'normal';
  export let onSelectRollModifier: (modifier: 'advantage' | 'disadvantage') => void = () => {};
  export let dicePool = 0;
  export let forcedLowRoll = false;
  export let effortDiceBonus = 0;
  export let pendingRoll = false;
  export let rollError = '';
  export let lastRoll: any = null;
  export let onSelectApproach: (name: string) => void = () => {};
  export let onSelectTrait: (name: string) => void = () => {};
  export let onRoll: () => void = () => {};
  export let onSpendEffort: (mode: 'extra-die' | 'reroll') => void = () => {};
  export let onAdjustWill: (delta: number) => void = () => {};
  export let onAdjustEffort: (delta: number) => void = () => {};
  let cursorX = 0;
  let cursorY = 0;
  let cursorVisible = false;
  let holdActive = false;
  let holdX = 0;
  let holdY = 0;
  let holdTimer: ReturnType<typeof setTimeout> | null = null;
  const HOLD_DURATION = 850;
  $: cursorDiceCount = !approachSelected ? 0 : Math.max(0, dicePool);
  $: canStartRoll = approachSelected && !pendingRoll && (!selectedSpell || (!!selectedTrait && canCastSelectedSpell));
  function trackPointer(event: MouseEvent) {
    cursorX = event.clientX;
    cursorY = event.clientY;
    cursorVisible = true;
  }
  function startHold(event: PointerEvent) {
    if (event.button !== 0 || !canStartRoll) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea, [contenteditable="true"], [role="button"]')) return;
    cancelHold();
    holdX = event.clientX;
    holdY = event.clientY;
    holdActive = true;
    holdTimer = setTimeout(() => {
      holdTimer = null;
      holdActive = false;
      if (canStartRoll) onRoll();
    }, HOLD_DURATION);
  }
  function cancelHold() {
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = null;
    holdActive = false;
  }

  const approaches = [
    { name: 'Tenacidad', meaning: 'Resistir', detail: 'Soportar presión, dolor, cansancio y mantenerse firme.' },
    { name: 'Disciplina', meaning: 'Controlar', detail: 'Mantener el control, actuar con precisión y dominar impulsos.' },
    { name: 'Instinto', meaning: 'Reaccionar', detail: 'Responder con rapidez, percibir peligros y actuar espontáneamente.' },
    { name: 'Ingenio', meaning: 'Razonar', detail: 'Analizar, comprender, recordar y encontrar soluciones.' }
  ];
  const stateDetails: Record<string, string> = {
    Mermado: 'Lesión o limitación física. Afecta al Enfoque Instinto.',
    Debilitado: 'Enfermedad, intoxicación o debilidad física. Afecta al Enfoque Tenacidad.',
    Ansioso: 'Miedo, terror o intimidación. Afecta al Enfoque Disciplina.',
    Confundido: 'Percepción o pensamiento alterados. Afecta al Enfoque Ingenio.',
    Abrumado: 'Siempre tira 2d6 y conserva el menor; con una moneda para añadir un dado, tira 1d6.'
  };
  $: groupedEquipment = character?.inventory || [];
  $: characterSpells = spells || [];
  $: selectedSpell = characterSpells.find((spell) => spell.id === selectedSpellId);
  $: canCastSelectedSpell = true;
</script>

<svelte:window on:pointerup={cancelHold} />

{#if !character?.created}
  <section class="sheet-empty">
    <span class="eyebrow">MIMPROV · PERSONAJE</span>
    <h1>Hoja de personaje</h1>
    <p>Todavía no has creado tu personaje.</p>
    <button on:click={onEdit}>Crear personaje</button>
  </section>
{:else}
  <section class="mimprov-sheet" class:conflict-active={conflictActive} on:mousemove={trackPointer} on:mouseleave={() => cursorVisible = false} on:pointerdown={startHold} on:pointercancel={cancelHold}>
    <header class="sheet-head">
      <div class="sheet-identity">
        <div class="portrait">
          {#if character.portrait}
            <img src={character.portrait} alt="Retrato de {character.name}">
          {:else}
            <span>✦</span>
          {/if}
        </div>
        <div class="identity-copy">
          <span class="eyebrow">PERSONAJE MIMPROV</span>
          <h1>{character.name || 'Sin nombre'}</h1>
          <p>{character.archetype || 'Sin arquetipo'} · {character.concept || 'Sin concepto'}</p>
          <div class="identity-details">
            <span>Edad: <strong>{character.age || '—'}</strong></span>
            <span>Apariencia: <strong>{character.appearance || '—'}</strong></span>
            <span>Experiencia: <strong>{character.experience || '—'}</strong></span>
          </div>
        </div>
      </div>
      {#if showManagementActions}
      <div class="sheet-head-actions">
        <input bind:this={portraitInput} class="portrait-file-input" type="file" accept="image/*" aria-label="Seleccionar imagen del personaje" on:change={onUploadPortrait}>
        <button type="button" class="portrait-button" on:click={choosePortrait}>{character.portrait ? 'Cambiar imagen' : 'Subir imagen'}</button>
        {#if character.portrait}<button type="button" class="portrait-remove-button" on:click={onRemovePortrait}>Quitar imagen</button>{/if}
        <button class="edit-button" on:click={onEdit}>Editar ficha</button>
        <button type="button" class="library-save-button" on:click={onSaveCharacter}>Guardar</button>
        {#if isSavedInLibrary}<button type="button" class="library-delete-button" on:click={onDeleteSavedCharacter}>Eliminar guardado</button>{/if}
      </div>
      {/if}
    </header>

    <div class="sheet-grid">
      <section class="sheet-panel">
        <h2>Enfoques</h2>
        <div class="approach-grid">
          {#each approaches as approach}
            <button type="button" class="approach" class:selected={approachSelected && selectedApproach === approach.name} class:muted-approach={approachSelected && selectedApproach !== approach.name} aria-pressed={approachSelected && selectedApproach === approach.name} on:click={() => onSelectApproach(approach.name)}>
              <span>{approach.meaning}</span><strong>{approach.name}</strong><b>{Number(character.approaches?.[approach.name]) || 0}</b><small>{approach.detail}</small>
            </button>
          {/each}
        </div>
        <p class="hold-roll-hint" class:hold-roll-disabled={!canStartRoll}>{canStartRoll ? 'Mantén presionada cualquier zona libre de la hoja para lanzar los dados.' : selectedSpell && !selectedTrait ? 'Selecciona también un Rasgo para lanzar este conjuro.' : 'Selecciona un Enfoque para habilitar la tirada.'}</p>
        {#if selectedSpell && selectedTrait}<p class="hint">Tirada de {selectedSpell.name}: Enfoque + Rasgo. Riesgo {selectedSpell.risk || (selectedSpell.magnitude === 'extraordinary' ? 'Alto' : selectedSpell.magnitude === 'moderate' ? 'Medio' : 'Bajo')}.</p>{/if}
      </section>

      <section class="sheet-panel">
        <h2>Rasgos</h2>
        {#if character.traits?.length}
          <div class="trait-list">
            {#each character.traits as trait}
              <button type="button" class="trait" class:selected={selectedTrait === trait} class:muted-trait={!!selectedTrait && selectedTrait !== trait} aria-pressed={selectedTrait === trait} on:click={() => onSelectTrait(trait)}>
                <strong>{traitLabel(trait)}</strong><p>{traitDescription(trait)}</p><small class="trait-die">{selectedTrait === trait ? '+1d6 seleccionado' : 'Seleccionar +1d6'}</small>
              </button>
            {/each}
          </div>
        {:else}<p class="empty-copy">No hay Rasgos registrados.</p>{/if}
        <div class="roll-modifier-controls" aria-label="Modificar reserva de dados">
          <button type="button" class="advantage-button" class:active={rollModifier === 'advantage'} aria-pressed={rollModifier === 'advantage'} on:click={() => onSelectRollModifier('advantage')}>Ventaja <small>+1d6</small></button>
          <button type="button" class="disadvantage-button" class:active={rollModifier === 'disadvantage'} aria-pressed={rollModifier === 'disadvantage'} on:click={() => onSelectRollModifier('disadvantage')}>Desventaja <small>−1d6</small></button>
        </div>
      </section>

      <div class="resource-pair">
        <section class="sheet-panel resource-panel">
          <h2>Voluntad</h2>
          <div class="resource-row">
            <div class="resource-dots" aria-label="Voluntad actual">
              {#each Array.from({ length: character.maxWill || 4 }) as _, index}
                <span class:filled={index < (Number(character.will) || 0)} class="resource-dot">♥</span>
              {/each}
            </div>
            <strong class="resource-value">{character.will} / {character.maxWill}</strong>
          </div>
          <div class="will-adjust-controls" aria-label="Ajustar Voluntad">
            <button type="button" on:click={() => onAdjustWill(-1)} disabled={Number(character.will) <= 0} aria-label="Perder 1 punto de Voluntad">−</button>
            <span>Ajustar Voluntad</span>
            <button type="button" on:click={() => onAdjustWill(1)} disabled={Number(character.will) >= Number(character.maxWill || 4)} aria-label="Recuperar 1 punto de Voluntad">+</button>
          </div>
          {#if forcedLowRoll}
            <p class="condition-note">Abrumado: todas las tiradas se realizan con 2d6 y se conserva el resultado menor, salvo que uses una moneda para añadir un dado; entonces tiras 1d6.</p>
          {:else}<p class="hint">La Voluntad representa la capacidad del personaje para sostenerse frente a la presión.</p>{/if}
        </section>

        <section class="sheet-panel resource-panel">
          <h2>Monedas de esfuerzo</h2>
          <div class="effort-coins" aria-label="Monedas de esfuerzo disponibles">
            {#each Array.from({ length: 3 }) as _, index}
              <button type="button" class="effort-coin" class:spent={index >= effortCoins} aria-label="Gastar moneda para añadir un dado" disabled={index >= effortCoins || pendingRoll || effortDiceBonus > 0 || index < effortMitigation} on:click={() => onSpendEffort('extra-die')}>✦</button>
            {/each}
            <strong class="resource-value">{effortCoins} / 3</strong>
          </div>
          <div class="will-adjust-controls effort-adjust-controls" aria-label="Ajustar monedas de sobreesfuerzo">
            <button type="button" on:click={() => onAdjustEffort(-1)} disabled={effortCoins <= 0} aria-label="Quitar 1 moneda de sobreesfuerzo">−</button>
            <span>Ajustar monedas</span>
            <button type="button" on:click={() => onAdjustEffort(1)} disabled={effortCoins >= 3} aria-label="Añadir 1 moneda de sobreesfuerzo">+</button>
          </div>
          <div class="will-adjust-controls effort-adjust-controls" aria-label="Reservar monedas para amortiguar el riesgo">
            <button type="button" on:click={() => onAdjustEffortMitigation(-1)} disabled={effortMitigation <= 0 || pendingRoll}>−</button>
            <span>{effortMitigation} para amortiguar riesgo</span>
            <button type="button" on:click={() => onAdjustEffortMitigation(1)} disabled={effortMitigation >= Math.max(0, effortCoins - (effortDiceBonus > 0 ? 1 : 0)) || pendingRoll}>+</button>
          </div>
          {#if effortMitigation > 0}<p class="effort-bonus">Si fracasas con riesgo, cada moneda reservada reduce en 1 la pérdida de Voluntad. Solo se gastan si amortiguan una pérdida.</p>{/if}
          {#if effortDiceBonus > 0}<p class="effort-bonus">Moneda gastada: +1d6 preparado para la próxima tirada.</p>{/if}
          {#if lastRoll?.retryNotation}<button type="button" class="effort-reroll" on:click={() => onSpendEffort('reroll')} disabled={pendingRoll || effortCoins <= 0}>↻ Repetir tirada</button>{/if}
          {#if forcedLowRoll && effortDiceBonus > 0}<p class="condition-note">Abrumado: esta tirada se realizará con 1d6 por la moneda de esfuerzo.</p>{/if}
        </section>
      </div>

      <section class="sheet-panel">
        <h2>Estados</h2>
        <div class="state-list">
          {#each Object.keys(stateDetails) as state}
            <button type="button" class="state state-toggle" class:state-active={activeStates.includes(state) || (state === 'Abrumado' && forcedLowRoll)} aria-pressed={activeStates.includes(state) || (state === 'Abrumado' && forcedLowRoll)} disabled={state === 'Abrumado' && Number(character.will) <= 0} on:click={() => onToggleState(state)}>
              <strong>{state}</strong><small>{stateDetails[state]}</small>
              <span class="state-select-label">{activeStates.includes(state) || (state === 'Abrumado' && forcedLowRoll) ? 'Estado activado · Pulsar para desactivar' : 'Estado desactivado · Pulsar para activar'}</span>
            </button>
          {/each}
        </div>
      </section>

      {#if magicEnabled}
      <section class="sheet-panel full">
        <div class="spell-heading"><h2>Magia</h2><button type="button" class="spell-add-button" disabled={!canAddSpells} on:click={() => showSpellCatalog = !showSpellCatalog}>{showSpellCatalog ? 'Cerrar catálogo' : '＋ Agregar conjuros'}</button></div>
        {#if !canAddSpells}<p class="empty-copy">Necesitas el Rasgo «Iniciado en lo arcano» para agregar conjuros.</p>{/if}
        {#if showSpellCatalog}
          <div class="spell-catalog"><h3>Base de datos de conjuros</h3>
            {#each [...new Set(catalogSpells.map((spell) => spell.category))] as category}
              <div class="spell-category"><h4>{category}</h4>
                {#each catalogSpells.filter((spell) => spell.category === category) as spell}
                  <article class="spell-catalog-item"><div><strong>{spell.name}</strong><p>{spell.effect}</p><small>{spell.magnitude === 'extraordinary' ? 'Magia extraordinaria' : spell.magnitude === 'moderate' ? 'Magia moderada' : 'Truco simple'} · Riesgo {spell.risk || (spell.magnitude === 'extraordinary' ? 'Alto' : spell.magnitude === 'moderate' ? 'Medio' : 'Bajo')}</small></div>
                    {#if characterSpells.some((known) => known.id === spell.id)}<span class="spell-added">Agregado</span>{:else}<button type="button" class="spell-add-button" on:click={() => onAddSpell(spell)}>Agregar</button>{/if}
                  </article>
                {/each}
              </div>
            {/each}
          </div>
        {/if}
        {#if characterSpells.length}
          <p class="spell-instruction">Selecciona un conjuro y luego elige un Enfoque y un Rasgo para realizar la tirada normal.</p>
          <div class="spell-grid">
            {#each characterSpells as spell}
              <button type="button" class="spell" class:selected-spell={selectedSpellId === spell.id} class:muted-spell={!!selectedSpellId && selectedSpellId !== spell.id} aria-pressed={selectedSpellId === spell.id} on:click={() => onSelectSpell(spell.id)}>
                <strong>{spell.name || 'Conjuro'}</strong><p>{spell.effect}</p><small>{spell.magnitude === 'extraordinary' ? 'Magia extraordinaria' : spell.magnitude === 'moderate' ? 'Magia moderada' : 'Truco simple'} · Riesgo {spell.risk || (spell.magnitude === 'extraordinary' ? 'Alto' : spell.magnitude === 'moderate' ? 'Medio' : 'Bajo')}</small>
                <span class="spell-select-label">{selectedSpellId === spell.id ? 'Conjuro seleccionado · volver a pulsar para quitar' : 'Seleccionar conjuro'}</span>
              </button>
            {/each}
          </div>
        {:else}<p class="empty-copy">No has añadido conjuros.</p>{/if}
        {#if selectedSpellId && characterSpells.find((spell) => spell.id === selectedSpellId)}
          {@const activeSpell = characterSpells.find((spell) => spell.id === selectedSpellId)}
          <p class="spell-cost-note">La magia siempre implica riesgo. Se aplica el mayor entre el riesgo del conjuro y el de la situación.</p>
        {/if}
      </section>
      {/if}

      <section class="sheet-panel full">
        <h2>Equipo</h2>
        {#if groupedEquipment.length}
          <div class="equipment-grid">
            {#each groupedEquipment as item}
              <button type="button" class="equipment-item" class:equipment-selected={selectedEquipmentIds.includes(Number(item.id))} aria-pressed={selectedEquipmentIds.includes(Number(item.id))} on:click={() => onToggleEquipment(Number(item.id))}>
                <strong>{equipmentDisplayName(item) || 'Objeto sin nombre'}</strong>
                <small>{traitLabel(item.trait || 'Personal')}</small>
                <span class="equipment-select-label">{selectedEquipmentIds.includes(Number(item.id)) ? '+1d6 seleccionado · Pulsar para quitar' : 'Seleccionar +1d6'}</span>
              </button>
            {/each}
          </div>
          <p class="hint">Selecciona los objetos que sean útiles y estén disponibles para esta acción. Cada objeto seleccionado añade +1d6.</p>
        {:else}<p class="empty-copy">No hay equipo registrado.</p>{/if}
      </section>
    </div>
    <p class="sheet-footnote">Hoja de personaje · MIMPROV</p>
    {#if cursorVisible}
      <div class="cursor-dice" style={`left:${cursorX + 14}px;top:${cursorY + 14}px`} aria-hidden="true">
        {#if cursorDiceCount === 0}<span class="cursor-zero">0</span>{:else}
          {#each Array.from({ length: Math.min(cursorDiceCount, 8) }) as _, index}<span>⚄</span>{/each}
          {#if cursorDiceCount > 8}<span>+{cursorDiceCount - 8}</span>{/if}
        {/if}
      </div>
    {/if}
    {#if holdActive}
      <div class="hold-roll-indicator" style={`left:${holdX}px;top:${holdY}px`} aria-hidden="true">
        <svg viewBox="0 0 60 60"><circle class="hold-track" cx="30" cy="30" r="25" /><circle class="hold-progress" cx="30" cy="30" r="25" /></svg>
        <span>⚄</span>
      </div>
    {/if}
  </section>
{/if}

<style lang="scss">
  .mimprov-sheet, .sheet-empty {
    --sheet-bg: #202124;
    --sheet-panel: #292b2e;
    --sheet-panel-inner: #202225;
    --sheet-line: #44474b;
    --sheet-text: #eeeeee;
    --sheet-muted: #b8b8b8;
    --sheet-accent: #f2c879;
    --sheet-gold: #d5a64b;
    color: var(--sheet-text);
    font-family: 'DM Sans', sans-serif;
  }
  .mimprov-sheet {
    margin: 1.5rem auto 3rem;
    padding: clamp(1rem, 3vw, 2.1rem);
    max-width: 1120px;
    border: 1px solid #806638;
    border-radius: 16px;
    background: linear-gradient(145deg, #292b2e, #202124);
    box-shadow: 0 18px 55px #0004, inset 0 0 0 999px rgba(120, 12, 24, .10);
    transition: background-color .7s ease, border-color .7s ease, box-shadow .8s ease, color .7s ease;
  }
  .mimprov-sheet.conflict-active {
    --sheet-bg:#050505;
    --sheet-panel:#111214;
    --sheet-panel-inner:#1b1c1f;
    --sheet-line:#71343a;
    --sheet-text:#f5f5f5;
    --sheet-muted:#b8b8b8;
    --sheet-accent:#f0eeee;
    --sheet-gold:#c7c7c7;
    border-color:#a52b36;
    background:linear-gradient(145deg,#101012,#030303);
    color:#f5f5f5;
  }
  .mimprov-sheet .sheet-panel,
  .mimprov-sheet .effort-controls,
  .mimprov-sheet .trait,
  .mimprov-sheet .state,
  .mimprov-sheet .spell,
  .mimprov-sheet .data-grid div,
  .mimprov-sheet .approach,
  .mimprov-sheet .effort-coin,
  .mimprov-sheet .sheet-roll-button,
  .mimprov-sheet .edit-button {
    transition: background-color .65s ease, border-color .65s ease, color .65s ease, box-shadow .65s ease;
  }
  .mimprov-sheet.conflict-active .sheet-panel,
  .mimprov-sheet.conflict-active .effort-controls,
  .mimprov-sheet.conflict-active .trait,
  .mimprov-sheet.conflict-active .state,
  .mimprov-sheet.conflict-active .spell,
  .mimprov-sheet.conflict-active .data-grid div {
    background:#111214;
    border-color:#71343a;
    color:#f5f5f5;
  }
  .mimprov-sheet.conflict-active h1,
  .mimprov-sheet.conflict-active h2,
  .mimprov-sheet.conflict-active h3,
  .mimprov-sheet.conflict-active .trait strong,
  .mimprov-sheet.conflict-active .state strong,
  .mimprov-sheet.conflict-active .spell strong,
  .mimprov-sheet.conflict-active .approach b,
  .mimprov-sheet.conflict-active .resource-value {
    color:#f2f2f2;
  }
  .mimprov-sheet.conflict-active .approach,
  .mimprov-sheet.conflict-active .effort-coin,
  .mimprov-sheet.conflict-active .sheet-roll-button,
  .mimprov-sheet.conflict-active .edit-button {
    background:#252629;
    color:#fff;
    border-color:#a52b36;
  }
  .mimprov-sheet.conflict-active .approach.selected,
  .mimprov-sheet.conflict-active .trait.selected {
    background:#3a2024;
    border-color:#d34b56;
    box-shadow:inset 0 0 0 1px #d34b56;
  }
  .mimprov-sheet.conflict-active .portrait { background:#151515; border-color:#a52b36; color:#ddd; }
  .mimprov-sheet.conflict-active .sheet-head { border-bottom-color:#71343a; }
  .mimprov-sheet.conflict-active .state { box-shadow:inset 3px 0 0 #a52b36; }
  .mimprov-sheet.conflict-active .identity-copy p,
  .mimprov-sheet.conflict-active .trait p,
  .mimprov-sheet.conflict-active .spell p,
  .mimprov-sheet.conflict-active .hint,
  .mimprov-sheet.conflict-active .empty-copy { color:#c5c5c5; }
  .sheet-head { display:flex; justify-content:space-between; align-items:center; gap:1.2rem; flex-wrap:wrap; margin-bottom:1.5rem; padding-bottom:1.3rem; border-bottom:1px solid var(--sheet-line); }
  .sheet-head-actions { display:flex; align-items:center; flex-wrap:wrap; gap:.5rem; }
  .portrait-file-input { display:none; }
  .portrait-button, .portrait-remove-button { border:1px solid var(--sheet-line); border-radius:7px; padding:.65rem .85rem; background:var(--sheet-panel-inner); color:var(--sheet-text); font-weight:650; cursor:pointer; }
  .portrait-button { border-color:var(--sheet-gold); color:var(--sheet-accent); }
  .portrait-remove-button { color:#e4aaaa; }
  .sheet-identity { display:flex; align-items:center; gap:1rem; min-width:0; }
  .portrait { width:150px; height:200px; max-width:100%; flex:0 0 150px; display:grid; place-items:center; overflow:hidden; border:1px solid #806638; border-radius:10px; background:var(--sheet-panel-inner); color:var(--sheet-gold); font-size:2rem; }
  .portrait img { width:100%; height:100%; object-fit:cover; }
  .identity-copy { min-width:0; }
  .eyebrow { color:var(--sheet-accent); font: .68rem 'DM Mono', monospace; letter-spacing:.15em; }
  h1 { margin:.25rem 0; color:var(--sheet-accent); font:800 clamp(1.5rem, 4vw, 2.2rem) Manrope, sans-serif; line-height:1.1; overflow-wrap:anywhere; }
  .identity-copy p { margin:.25rem 0 0; color:#c7c7c7; }
  .edit-button, .sheet-empty button { border:1px solid var(--sheet-accent); border-radius:7px; padding:.65rem 1rem; background:var(--sheet-accent); color:#171717; font-weight:700; cursor:pointer; }
  .library-save-button, .library-delete-button { border:1px solid var(--sheet-gold); border-radius:7px; padding:.65rem .85rem; background:var(--sheet-panel-inner); color:var(--sheet-accent); font-weight:750; cursor:pointer; }
  .library-delete-button { border-color:#a95b5b; color:#f0aaaa; }
  .sheet-grid { display:grid; grid-template-columns:1fr; gap:1rem; }
  .identity-details { display:flex; flex-wrap:wrap; gap:.35rem .9rem; margin-top:.55rem; color:var(--sheet-muted); font-size:.72rem; }
  .identity-details strong { color:var(--sheet-text); font-weight:650; }
  .resource-pair { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem; }
  .resource-panel { min-width:0; }
  .resource-panel h2 { min-height:2.2em; }
  .sheet-panel { min-width:0; padding:1.15rem; border:1px solid var(--sheet-line); border-radius:10px; background:#202225; }
  .sheet-panel.full { grid-column:1/-1; }
  h2 { margin:0 0 1rem; color:var(--sheet-accent); font:700 1rem Manrope,sans-serif; }
  .data-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.8rem; }
  .data-grid div { min-width:0; padding:.75rem; border:1px solid var(--sheet-line); border-radius:7px; background:var(--sheet-panel-inner); }
  .data-grid span, .approach>span { display:block; margin-bottom:.35rem; color:var(--sheet-muted); font: .62rem 'DM Mono',monospace; letter-spacing:.1em; text-transform:uppercase; }
  .data-grid strong { display:block; color:var(--sheet-text); overflow-wrap:anywhere; font-size:.9rem; }
  .data-grid .wide { grid-column:1/-1; }
  .approach-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.6rem; }
  .approach { width:100%; text-align:left; color:inherit; cursor:pointer; font:inherit; display:grid; grid-template-columns:1fr auto; gap:.25rem .5rem; align-items:center; padding:.8rem; border:1px solid #806638; border-radius:8px; background:#303236; box-shadow:inset 0 0 0 1px rgba(213,166,75,.12); }
  .approach>span { grid-column:1/-1; margin:0; color:var(--sheet-gold); }
  .approach.selected, .trait.selected { opacity:1 !important; filter:none !important; border-color:var(--sheet-accent); background:#373a3e; box-shadow:inset 0 0 0 1px var(--sheet-accent); }
  .approach.muted-approach { opacity:.42; filter:grayscale(1); }
  .trait.muted-trait { opacity:.35 !important; filter:grayscale(1) !important; }
  .effort-controls { margin-top:.8rem; padding:.8rem; border:1px solid var(--sheet-line); border-radius:8px; background:var(--sheet-panel-inner); }
  .effort-controls h3 { margin:0 0 .6rem; color:var(--sheet-gold); font:700 .78rem Manrope,sans-serif; }
  .effort-coins { display:flex; align-items:center; gap:.5rem; flex-wrap:wrap; }
  .effort-coin { width:38px; height:38px; border:1px solid var(--sheet-gold); border-radius:50%; background:var(--sheet-gold); color:#171717; font-size:1.25rem; cursor:pointer; }
  .effort-coin.spent { opacity:.25; filter:grayscale(1); cursor:not-allowed; }
  .effort-reroll { margin-top:.65rem; padding:.5rem .7rem; border:1px solid var(--sheet-line); border-radius:7px; background:#373a3e; color:var(--sheet-text); font-size:.78rem; cursor:pointer; }
  .approach-roll-button { width:100%; margin-top:.85rem; }
  .hold-roll-hint { margin:.85rem 0 0; padding:.75rem .85rem; border:1px dashed var(--sheet-gold); border-radius:8px; color:var(--sheet-accent); background:var(--sheet-panel-inner); text-align:center; font-size:.78rem; line-height:1.45; }
  .hold-roll-hint.hold-roll-disabled { color:var(--sheet-muted); border-color:var(--sheet-line); }
  .hold-roll-indicator { position:fixed; z-index:10000; width:60px; height:60px; transform:translate(-50%,-50%); pointer-events:none; filter:drop-shadow(0 2px 5px #000c); }
  .hold-roll-indicator svg { width:100%; height:100%; transform:rotate(-90deg); }
  .hold-roll-indicator circle { fill:none; stroke-width:4; }
  .hold-track { stroke:#ffffff55; }
  .hold-progress { stroke:var(--sheet-accent); stroke-linecap:round; stroke-dasharray:157.1; stroke-dashoffset:157.1; animation:hold-charge .85s linear forwards; }
  .hold-roll-indicator span { position:absolute; inset:0; display:grid; place-items:center; color:var(--sheet-accent); font-size:1.25rem; }
  @keyframes hold-charge { to { stroke-dashoffset:0; } }
  .effort-bonus { margin:.7rem 0 0; color:var(--sheet-gold); font-size:.8rem; line-height:1.45; }
  .approach:focus-visible, .trait:focus-visible { outline:2px solid var(--sheet-gold); outline-offset:2px; }
  .approach strong { color:var(--sheet-text); font-size:.86rem; }
  .approach b { color:var(--sheet-accent); font:800 1.4rem Manrope,sans-serif; }
  .approach small { grid-column:1/-1; color:var(--sheet-muted); font-size:.72rem; line-height:1.4; }
  .trait-list, .state-list, .spell-grid { display:grid; gap:.6rem; }
  .trait-list { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .trait, .state, .spell { padding:.8rem; border:1px solid var(--sheet-line); border-radius:8px; background:var(--sheet-panel-inner); }
  button.state-toggle { width:100%; text-align:left; color:inherit; cursor:pointer; font:inherit; }
  button.state-toggle.state-active { border-color:var(--sheet-accent); background:#373a3e; box-shadow:inset 0 0 0 1px var(--sheet-accent); }
  button.state-toggle:not(.state-active) { opacity:.55; filter:grayscale(.65); }
  .state-select-label { display:block; margin-top:.5rem; color:var(--sheet-gold); font-size:.7rem; }
  .spell-heading { display:flex; align-items:center; justify-content:space-between; gap:.8rem; flex-wrap:wrap; }
  .spell-heading h2 { margin-bottom:.4rem; }
  .spell-add-button { border:1px solid var(--sheet-gold); border-radius:7px; padding:.55rem .8rem; background:#373a3e; color:var(--sheet-accent); font-weight:700; cursor:pointer; }
  .spell-add-button:disabled { opacity:.45; cursor:not-allowed; }
  .spell-instruction,.spell-cost-note { margin:.6rem 0; color:var(--sheet-muted); font-size:.8rem; line-height:1.5; }
  .spell-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  button.spell { width:100%; text-align:left; color:inherit; cursor:pointer; font:inherit; }
  .spell.selected-spell { border-color:var(--sheet-accent); background:#373a3e; box-shadow:inset 0 0 0 1px var(--sheet-accent); opacity:1; filter:none; }
  .spell.muted-spell { opacity:.32; filter:grayscale(1); }
  .spell-select-label { display:block; margin-top:.55rem; color:var(--sheet-gold); font-size:.7rem; }
  .spell-catalog { margin:.8rem 0 1rem; padding:.85rem; border:1px solid var(--sheet-line); border-radius:8px; background:var(--sheet-panel-inner); }
  .spell-catalog h3 { margin:0 0 .7rem; color:var(--sheet-accent); font-size:.9rem; }
  .spell-category { margin-top:.8rem; }
  .spell-category h4 { margin:.4rem 0; color:var(--sheet-gold); font-size:.78rem; }
  .spell-catalog-item { display:flex; align-items:center; justify-content:space-between; gap:.7rem; padding:.65rem 0; border-top:1px solid var(--sheet-line); }
  .spell-catalog-item p { margin:.25rem 0; color:var(--sheet-muted); font-size:.78rem; line-height:1.4; }
  .spell-catalog-item small { color:var(--sheet-muted); font-size:.7rem; }
  .spell-added { color:var(--sheet-gold); font-size:.72rem; white-space:nowrap; }
  button.trait { width:100%; text-align:left; color:inherit; cursor:pointer; font:inherit; }
  button.trait:not(.muted-trait) { opacity:1; filter:none; border-color:#806638; background:#303236; box-shadow:inset 0 0 0 1px rgba(213,166,75,.12); }
  .trait-die { display:block; margin-top:.5rem; color:var(--sheet-gold); font-size:.72rem; }
  .roll-modifier-controls { display:flex; flex-wrap:wrap; gap:.55rem; margin-top:.8rem; }
  .roll-modifier-controls button { flex:1 1 8rem; display:flex; align-items:center; justify-content:center; gap:.45rem; min-height:2.6rem; padding:.55rem .7rem; border:1px solid var(--sheet-line); border-radius:8px; background:var(--sheet-panel-inner); color:var(--sheet-text); font:inherit; font-size:.82rem; font-weight:750; cursor:pointer; }
  .roll-modifier-controls button small { color:var(--sheet-muted); font-size:.72rem; }
  .roll-modifier-controls .advantage-button.active { border-color:#6cbb7b; background:#202b23; color:#d8f0dc; box-shadow:inset 0 0 0 1px #6cbb7b66; }
  .roll-modifier-controls .disadvantage-button.active { border-color:#d64b55; background:#302124; color:#ffdede; box-shadow:inset 0 0 0 1px #d64b5566; }
  .roll-modifier-controls button:focus-visible { outline:2px solid var(--sheet-gold); outline-offset:2px; }
  .roll-panel { display:grid; gap:.85rem; }
  .roll-selection-summary { display:flex; flex-wrap:wrap; gap:.6rem; }
  .roll-selection-summary>span { display:grid; gap:.2rem; padding:.65rem .8rem; border:1px solid var(--sheet-line); border-radius:7px; background:var(--sheet-panel-inner); }
  .roll-selection-summary small, .pool-readout small { color:var(--sheet-muted); font-size:.68rem; }
  .roll-selection-summary strong { color:var(--sheet-text); font-size:.84rem; }
  .penalty-tag strong { color:#f2c879; }
  .help-toggle { display:flex; align-items:flex-start; gap:.65rem; padding:.75rem; border:1px solid var(--sheet-line); border-radius:7px; background:var(--sheet-panel-inner); cursor:pointer; }
  .help-toggle input { margin-top:.2rem; accent-color:var(--sheet-accent); }
  .help-toggle span { display:grid; gap:.25rem; }
  .help-toggle strong { color:var(--sheet-text); font-size:.84rem; }
  .help-toggle small { color:var(--sheet-muted); font-size:.72rem; line-height:1.4; }
  .modifier-picker { display:grid; gap:.5rem; }
  .modifier-options, .effort-actions { display:flex; flex-wrap:wrap; gap:.5rem; }
  .modifier-options button, .effort-actions button { padding:.55rem .75rem; border:1px solid var(--sheet-line); border-radius:7px; background:var(--sheet-panel-inner); color:var(--sheet-text); cursor:pointer; }
  .modifier-options button.active { border-color:var(--sheet-accent); background:#373a3e; }
  .pool-readout { display:flex; flex-wrap:wrap; align-items:center; gap:.7rem; padding:.8rem; border:1px solid var(--sheet-line); border-radius:8px; background:var(--sheet-panel-inner); }
  .pool-readout span { color:var(--sheet-muted); font-size:.78rem; }
  .pool-readout strong { color:var(--sheet-accent); font:800 1.25rem Manrope,sans-serif; }
  .pool-readout small { flex-basis:100%; }
  .sheet-roll-button { padding:.8rem 1rem; border:1px solid var(--sheet-accent); border-radius:7px; background:var(--sheet-accent); color:#171717; font-weight:800; cursor:pointer; }
  .sheet-roll-button:disabled, .effort-actions button:disabled { opacity:.45; cursor:not-allowed; }
  .roll-error { margin:0; color:#ff9c91; font-size:.8rem; }
  .sheet-roll-result { padding:.85rem; border:1px solid var(--sheet-line); border-radius:8px; background:var(--sheet-panel-inner); }
  .result-title { display:flex; justify-content:space-between; gap:.5rem; flex-wrap:wrap; color:var(--sheet-accent); }
  .sheet-dice-results { display:flex; flex-wrap:wrap; gap:.4rem; margin:.7rem 0; }
  .sheet-dice-results span { display:grid; place-items:center; width:34px; height:34px; border:1px solid var(--sheet-line); border-radius:7px; color:var(--sheet-text); }
  .sheet-dice-results span.kept { border-color:var(--sheet-accent); background:var(--sheet-accent); color:#171717; font-weight:800; }
  .cursor-dice { position:fixed; z-index:9999; display:flex; gap:2px; pointer-events:none; filter:drop-shadow(0 2px 3px #000b); }
  .cursor-dice span { display:grid; place-items:center; width:22px; height:22px; border:1px solid #d2a954; border-radius:5px; background:#373a3e; color:#f4f4f4; font-size:15px; font-weight:800; }
  .cursor-dice .cursor-zero { width:auto; min-width:22px; padding:0 5px; font-size:14px; }
  .trait strong, .state strong, .spell strong { color:var(--sheet-accent); }
  .trait p, .spell p { margin:.35rem 0 0; color:#c7c7c7; font-size:.82rem; line-height:1.5; }
  .state small, .spell small, .equipment-item small { display:block; margin-top:.3rem; color:var(--sheet-muted); font-size:.72rem; line-height:1.4; }
  .resource-row { display:flex; justify-content:space-between; align-items:center; gap:.8rem; flex-wrap:wrap; }
  .resource-dots { display:flex; gap:.35rem; flex-wrap:wrap; }
  .resource-dot { width:30px; height:30px; display:grid; place-items:center; border:1px solid #806638; border-radius:50%; background:var(--sheet-panel-inner); color:#888888; font-size:.85rem; }
  .resource-dot.filled { border-color:var(--sheet-accent); background:var(--sheet-accent); color:#171717; }
  .effort-dots .resource-dot.filled { border-color:var(--sheet-gold); background:var(--sheet-gold); }
  .resource-value { color:var(--sheet-gold); font:700 1.2rem Manrope,sans-serif; white-space:nowrap; }
  .will-adjust-controls { display:flex; align-items:center; justify-content:center; gap:.75rem; margin-top:.85rem; }
  .will-adjust-controls button { width:2rem; height:2rem; padding:0; border:1px solid var(--sheet-gold); border-radius:6px; background:#373a3e; color:var(--sheet-accent); font-size:1.2rem; font-weight:800; cursor:pointer; }
  .will-adjust-controls button:disabled { opacity:.3; cursor:not-allowed; }
  .effort-adjust-controls { margin-top:.65rem; }
  .will-adjust-controls span { color:var(--sheet-muted); font-size:.75rem; }
  .hint, .empty-copy, .condition-note { margin:.8rem 0 0; color:var(--sheet-muted); font-size:.8rem; line-height:1.5; }
  .condition-note { color:#f2c879; }
  .equipment-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:.55rem; }
  .equipment-item { min-width:0; padding:.7rem; border:1px solid var(--sheet-line); border-radius:7px; background:var(--sheet-panel-inner); }
  button.equipment-item { width:100%; text-align:left; color:inherit; cursor:pointer; font:inherit; }
  button.equipment-item.equipment-selected { border-color:var(--sheet-accent); background:#373a3e; box-shadow:inset 0 0 0 1px var(--sheet-accent); }
  button.equipment-item:not(.equipment-selected) { opacity:.58; filter:grayscale(.55); }
  .equipment-select-label { display:block; margin-top:.5rem; color:var(--sheet-gold); font-size:.7rem; }
  .equipment-item strong { display:block; color:var(--sheet-text); font-size:.82rem; overflow-wrap:anywhere; }
  .notes { min-height:3rem; margin:0; color:#c7c7c7; white-space:pre-wrap; overflow-wrap:anywhere; }
  .sheet-footnote { margin:1rem 0 0; color:var(--sheet-muted); text-align:center; font-size:.68rem; }
  .sheet-empty { margin:2rem auto; max-width:650px; padding:2rem; border:1px solid #806638; border-radius:12px; background:linear-gradient(145deg,#292b2e,#202124); text-align:center; }
  .sheet-empty h1 { font-size:1.8rem; }
  .sheet-empty p { color:var(--sheet-muted); }
  @media(max-width:700px) { .sheet-panel.full { grid-column:auto; } .resource-pair { grid-template-columns:repeat(2,minmax(0,1fr)); } .trait-list { grid-template-columns:1fr; } .equipment-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .spell-grid { grid-template-columns:1fr; } .sheet-head { align-items:flex-start; } }
  @media(max-width:430px) { .resource-pair { grid-template-columns:1fr; } .resource-panel h2 { min-height:0; } .equipment-grid { grid-template-columns:1fr; } .portrait { width:min(150px, 100%); height:auto; aspect-ratio:3 / 4; flex:0 1 150px; } }
</style>
