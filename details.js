const DEFAULT_LIBRARY_SOURCE = window.DEFAULT_DATASET_SOURCE || null;
const DEFAULT_LIBRARY_FALLBACK = DEFAULT_LIBRARY_SOURCE?.fallback || null;

const libraryState = {
    tools: [],
    query: '',
    selected: '',
    loaded: false
};

const cardsContainerId = 'toolCards';

async function initializeLibrary() {
    const cardsContainer = document.getElementById(cardsContainerId);
    const statusEl = document.getElementById('libraryStatus');
    const searchInput = document.getElementById('librarySearch');

    if (!cardsContainer || !statusEl || !searchInput) {
        console.warn('Elementos esenciales de la biblioteca no encontrados.');
        return;
    }

    const params = new URLSearchParams(window.location.search);
    libraryState.selected = params.get('tool') || '';

    const sourceLabel = DEFAULT_LIBRARY_SOURCE?.label || 'la hoja de cálculo compartida';
    const sourceUrl = DEFAULT_LIBRARY_SOURCE?.url || buildGoogleSheetCsvUrl(DEFAULT_GOOGLE_SHEET.sheetId, DEFAULT_GOOGLE_SHEET.gid);
    const fallbackLabel = DEFAULT_LIBRARY_FALLBACK?.label || 'la copia local de respaldo';
    const fallbackUrl = DEFAULT_LIBRARY_FALLBACK?.url || null;

    updateLibraryStatus(`Sincronizando con ${sourceLabel}...`);

    try {
        const parsed = await fetchDatasetFromUrl(sourceUrl, sourceLabel);
        await populateLibrary(parsed, sourceLabel);
    } catch (error) {
        console.error('❌ Error cargando la biblioteca remota:', error);

        if (!fallbackUrl) {
            updateLibraryStatus(`⚠️ ${error.message}`, true);
            return;
        }

        updateLibraryStatus(`⚠️ ${error.message}. Usando ${fallbackLabel}...`, true);

        try {
            const parsed = await fetchDatasetFromUrl(fallbackUrl, fallbackLabel);
            await populateLibrary(parsed, fallbackLabel, true);
        } catch (fallbackError) {
            console.error('❌ También falló el respaldo local de la biblioteca:', fallbackError);
            updateLibraryStatus(`❌ ${fallbackError.message}`, true);
            return;
        }
    }

    searchInput.addEventListener('input', (event) => {
        libraryState.query = event.target.value.trim().toLowerCase();
        renderToolCards();
    });
}

async function populateLibrary(parsedDataset, sourceLabel, usedFallback = false) {
    const enriched = applyOsintStructure(parsedDataset);

    libraryState.tools = enriched.tools
        .map(enhanceToolForLibrary)
        .sort((a, b) => a.displayName.localeCompare(b.displayName));
    libraryState.loaded = true;

    renderToolCards();
    updateLibraryStatus(usedFallback
        ? `♻️ Datos cargados desde ${sourceLabel}.`
        : `📡 Datos sincronizados desde ${sourceLabel}.`
    );
}

function enhanceToolForLibrary(tool) {
    const enrichment = findToolEnrichment(tool.name || tool.url) || {};
    const manual = (tool.manual && tool.manual.length ? tool.manual : enrichment.manual) || [];
    const sources = (tool.sources && tool.sources.length ? tool.sources : enrichment.sources) || [];

    return {
        ...tool,
        displayName: enrichment.displayName || tool.name,
        summary: tool.description || enrichment.summary || 'Descripción pendiente.',
        manual,
        sources,
        quickTips: tool.quickTips || enrichment.quickTips || '',
        website: tool.url || enrichment.website || '',
        normalizedName: normalizeToolName(tool.name),
        tags: tool.tags || enrichment.tags || []
    };
}

function renderToolCards() {
    const cardsContainer = document.getElementById(cardsContainerId);
    if (!cardsContainer) return;

    const filteredTools = filterTools(libraryState.tools, libraryState.query);

    if (!filteredTools.length) {
        cardsContainer.innerHTML = '<p class="empty-state">No se encontraron herramientas con ese criterio.</p>';
        updateLibraryStatus('Sin resultados. Ajusta tu búsqueda.');
        return;
    }

    cardsContainer.innerHTML = filteredTools
        .map(tool => createToolCard(tool))
        .join('');

    highlightSelectedCard();
    updateLibraryStatus(`Mostrando ${filteredTools.length} de ${libraryState.tools.length} herramientas.`);
}

function filterTools(tools, query) {
    if (!query) return tools;

    return tools.filter(tool => {
        const haystack = [
            tool.displayName,
            tool.summary,
            tool.category,
            tool.osintCategory,
            (tool.quickTips || ''),
            ...(tool.tags || []),
            ...(tool.manual || []),
            ...((tool.sources || []).map(source => source.title))
        ].join(' ').toLowerCase();

        return haystack.includes(query);
    });
}

function createToolCard(tool) {
    const badgesHTML = (tool.badges || []).map(badge =>
        `<span class="badge badge-${badge.type}">${badge.label}</span>`
    ).join(' ');

    const manualHTML = tool.manual && tool.manual.length
        ? `<ol class="manual-list">${tool.manual.map(step => `<li>${step}</li>`).join('')}</ol>`
        : '<p class="manual-placeholder">Sin manual disponible.</p>';

    const sourcesHTML = (tool.sources || []).slice(0, 3).map(source => (
        `<article class="source-card">
            <h4>${source.title}</h4>
            <a href="${source.url}" target="_blank" rel="noopener">Visitar fuente ↗</a>
        </article>`
    )).join('');

    const selectedClass = libraryState.selected && tool.normalizedName === normalizeToolName(libraryState.selected)
        ? 'selected'
        : '';

    return `
        <article class="tool-card ${selectedClass}" data-name="${tool.normalizedName}">
            <header class="tool-card-header">
                <div>
                    <p class="tool-category">${tool.category} • ${tool.osintCategory}</p>
                    <h2>${tool.displayName}</h2>
                </div>
                ${badgesHTML ? `<div class="tool-badges">${badgesHTML}</div>` : ''}
            </header>
            <p class="tool-summary">${tool.summary}</p>
            ${tool.quickTips ? `<p class="tool-tip">💡 ${tool.quickTips}</p>` : ''}
            <section>
                <h3>Manual de uso</h3>
                ${manualHTML}
            </section>
            <section>
                <h3>Fuentes consultadas</h3>
                <div class="sources-grid">
                    ${sourcesHTML}
                </div>
            </section>
            <footer class="tool-card-actions">
                ${tool.website ? `<a class="btn-pill" href="${tool.website}" target="_blank" rel="noopener">Visitar sitio oficial</a>` : ''}
                <a class="btn-pill secondary" href="index.html">Ver en el grafo</a>
            </footer>
        </article>
    `;
}

function highlightSelectedCard() {
    if (!libraryState.selected) return;
    const normalized = normalizeToolName(libraryState.selected);
    const safeSelector = typeof CSS !== 'undefined' && CSS.escape
        ? CSS.escape(normalized)
        : normalized.replace(/"/g, '\\"');
    const card = document.querySelector(`.tool-card[data-name="${safeSelector}"]`);
    if (card) {
        card.classList.add('selected');
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function updateLibraryStatus(message, isError = false) {
    const statusEl = document.getElementById('libraryStatus');
    if (!statusEl) return;

    statusEl.textContent = message;
    statusEl.classList.toggle('error', Boolean(isError));
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeLibrary);
} else {
    initializeLibrary();
}
