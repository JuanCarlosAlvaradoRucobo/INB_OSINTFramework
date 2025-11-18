// ============================================
// OSINT & Pentesting Framework - Graph View
// ============================================

// Global State
const DEFAULT_DATASET = window.DEFAULT_DATASET_SOURCE || null;
const DEFAULT_DATASET_FALLBACK = DEFAULT_DATASET?.fallback || null;

const state = {
    data: null,
    layout: localStorage.getItem('graphLayout') || 'framework',
    theme: localStorage.getItem('theme') || 'light',
    filters: {
        free: true,
        paid: true,
        registration: true,
        active: true,
        inactive: true,
        obsolete: true
    },
    searchTerm: '',
    simulation: null,
    zoom: null
};

// Las funciones de parseo y enriquecimiento de datos fueron movidas a data-utils.js
// para poder compartirlas con la vista detallada.

// ============================================
// Graph Renderer
// ============================================
class GraphRenderer {
    constructor(containerId) {
        this.container = d3.select(`#${containerId}`);
        this.width = this.container.node().clientWidth;
        this.height = this.container.node().clientHeight;
        
        this.svg = this.container
            .append('g')
            .attr('class', 'graph-group');

        this.setupZoom();
        this.createArrowMarker();
    }

    setupZoom() {
        state.zoom = d3.zoom()
            .scaleExtent([0.1, 4])
            .on('zoom', (event) => {
                this.svg.attr('transform', event.transform);
            });

        this.container.call(state.zoom);
    }

    createArrowMarker() {
        this.container
            .append('defs')
            .append('marker')
            .attr('id', 'arrowhead')
            .attr('viewBox', '-0 -5 10 10')
            .attr('refX', 25)
            .attr('refY', 0)
            .attr('orient', 'auto')
            .attr('markerWidth', 8)
            .attr('markerHeight', 8)
            .append('path')
            .attr('d', 'M 0,-5 L 10,0 L 0,5')
            .attr('fill', getComputedStyle(document.documentElement).getPropertyValue('--link-color'));
    }

    renderRadial(data) {
        this.clear();

        const { nodes, links, categoryOrder } = this.prepareGraphData(data);

        const radius = Math.min(this.width, this.height) / 2 - 150;
        const rootNode = nodes.find(n => n.type === 'root');
        if (rootNode) {
            rootNode.fx = this.width / 2;
            rootNode.fy = this.height / 2;
        }

        const categoryNodes = (categoryOrder || [])
            .map(category => nodes.find(n => n.id === category && n.type === 'category'))
            .filter(Boolean);
        const angleStep = categoryNodes.length > 0 ? (2 * Math.PI) / categoryNodes.length : 0;

        categoryNodes.forEach((node, i) => {
            const angle = i * angleStep;
            node.fx = this.width / 2 + radius * Math.cos(angle);
            node.fy = this.height / 2 + radius * Math.sin(angle);
        });

        const toolNodes = nodes.filter(n => n.type === 'tool');
        const toolsByCategory = new Map();

        toolNodes.forEach(node => {
            const categoryName = node.data.osintCategory || node.data.category;
            if (!toolsByCategory.has(categoryName)) {
                toolsByCategory.set(categoryName, []);
            }
            toolsByCategory.get(categoryName).push(node);
        });

        toolNodes.forEach(node => {
            const categoryName = node.data.osintCategory || node.data.category;
            const categoryIndex = categoryNodes.findIndex(cat => cat.id === categoryName);
            const currentIndex = categoryIndex >= 0 ? categoryIndex : 0;
            const categoryAngle = angleStep * currentIndex;
            const siblings = toolsByCategory.get(categoryName) || [];
            const toolIndex = siblings.indexOf(node);
            const toolAngleOffset = siblings.length > 0
                ? (toolIndex / siblings.length) * (angleStep * 0.8) - (angleStep * 0.4)
                : 0;

            const toolRadius = radius * 0.6;
            node.fx = this.width / 2 + toolRadius * Math.cos(categoryAngle + toolAngleOffset);
            node.fy = this.height / 2 + toolRadius * Math.sin(categoryAngle + toolAngleOffset);
        });

        this.renderGraph(nodes, links);
    }

    renderForce(data) {
        this.clear();

        const { nodes, links } = this.prepareGraphData(data);

        // Remove fixed positions for force layout but keep root centered
        nodes.forEach(node => {
            if (node.type === 'root') {
                node.fx = this.width / 2;
                node.fy = this.height / 2;
            } else {
                delete node.fx;
                delete node.fy;
            }
        });

        // Create force simulation with better settings
        state.simulation = d3.forceSimulation(nodes)
            .force('link', d3.forceLink(links).id(d => d.id).distance(80).strength(0.5))
            .force('charge', d3.forceManyBody().strength(-200).distanceMax(400))
            .force('center', d3.forceCenter(this.width / 2, this.height / 2))
            .force('collision', d3.forceCollide().radius(35))
            .force('x', d3.forceX(this.width / 2).strength(0.05))
            .force('y', d3.forceY(this.height / 2).strength(0.05))
            .alphaDecay(0.02); // Slower decay for smoother animation

        this.renderGraph(nodes, links, true);
    }

    renderFramework(data) {
        this.clear();

        const hierarchyData = this.buildFrameworkHierarchy(data);
        const root = d3.hierarchy(hierarchyData);

        const horizontalSpace = Math.max(this.width - 240, 360);
        const verticalSpace = Math.max(this.height - 120, 360);
        const treeLayout = d3.tree().size([verticalSpace, horizontalSpace]);
        treeLayout(root);

        const nodes = [];
        root.each(node => {
            nodes.push({
                id: node.data.id,
                type: node.data.type,
                label: node.data.label,
                radius: node.data.type === 'root' ? 20 : node.data.type === 'category' ? 16 : 10,
                data: node.data.data || null,
                fx: node.y + 100,
                fy: node.x + 60
            });
        });

        const nodeMap = new Map(nodes.map(node => [node.id, node]));
        const links = root.links().map(link => ({
            source: nodeMap.get(link.source.data.id),
            target: nodeMap.get(link.target.data.id),
            type: link.target.data.type === 'tool' ? 'category-tool' : 'root-category'
        }));

        this.renderGraph(nodes, links);
    }

    buildFrameworkHierarchy(data) {
        const rootLabel = data.structure?.root || OSINT_STRUCTURE.root;
        const fallbackCategory = data.structure?.fallback || OSINT_STRUCTURE.fallback;
        const categories = data.structure?.categories || [];

        const categoryMap = new Map();
        categories.forEach(category => categoryMap.set(category, []));

        (data.tools || []).forEach(tool => {
            if (!this.shouldShowTool(tool)) return;
            const categoryId = tool.osintCategory || tool.category || fallbackCategory;
            if (!categoryMap.has(categoryId)) {
                categoryMap.set(categoryId, []);
            }
            categoryMap.get(categoryId).push(tool);
        });

        const children = Array.from(categoryMap.entries())
            .filter(([, tools]) => tools.length > 0)
            .map(([category, tools]) => ({
                id: category,
                label: category,
                type: 'category',
                children: tools.map(tool => ({
                    id: tool.name,
                    label: tool.name,
                    type: 'tool',
                    data: tool
                }))
            }));

        return {
            id: rootLabel,
            label: rootLabel,
            type: 'root',
            children
        };
    }

    prepareGraphData(data) {
        const nodes = [];
        const links = [];
        const nodeIds = new Set();

        const categoryOrder = data.structure?.categories || data.categories || [];
        const rootId = data.structure?.root;

        if (rootId && !nodeIds.has(rootId)) {
            nodes.push({
                id: rootId,
                type: 'root',
                label: rootId,
                radius: 20
            });
            nodeIds.add(rootId);
        }

        categoryOrder.forEach(category => {
            if (!nodeIds.has(category)) {
                nodes.push({
                    id: category,
                    type: 'category',
                    label: category,
                    radius: 15
                });
                nodeIds.add(category);
            }

            if (rootId) {
                links.push({
                    source: rootId,
                    target: category,
                    type: 'root-category'
                });
            }
        });

        data.tools.forEach(tool => {
            if (!this.shouldShowTool(tool)) return;

            const categoryId = tool.osintCategory || tool.category || data.structure?.fallback || OSINT_STRUCTURE.fallback;

            if (!nodeIds.has(categoryId)) {
                nodes.push({
                    id: categoryId,
                    type: 'category',
                    label: categoryId,
                    radius: 15
                });
                nodeIds.add(categoryId);

                if (rootId) {
                    links.push({
                        source: rootId,
                        target: categoryId,
                        type: 'root-category'
                    });
                }
            }

            if (!nodeIds.has(tool.name)) {
                nodes.push({
                    id: tool.name,
                    type: 'tool',
                    label: tool.name,
                    radius: 12,
                    data: tool
                });
                nodeIds.add(tool.name);
            }

            links.push({
                source: categoryId,
                target: tool.name,
                type: 'category-tool'
            });
        });

        this.createSimilarityLinks(data.tools, links, nodeIds);

        const nodeMap = new Map(nodes.map(node => [node.id, node]));
        const resolvedLinks = links.map(link => ({
            ...link,
            source: nodeMap.get(link.source) || link.source,
            target: nodeMap.get(link.target) || link.target
        }));

        return { nodes, links: resolvedLinks, categoryOrder };
    }

    createSimilarityLinks(tools, links, nodeIds) {
        const visibleTools = tools.filter(t => this.shouldShowTool(t));

        for (let i = 0; i < visibleTools.length; i++) {
            for (let j = i + 1; j < visibleTools.length; j++) {
                const tool1 = visibleTools[i];
                const tool2 = visibleTools[j];

                if (this.areSimilar(tool1, tool2)) {
                    links.push({
                        source: tool1.name,
                        target: tool2.name,
                        type: 'similarity'
                    });
                }
            }
        }
    }

    areSimilar(tool1, tool2) {
        // Check if tools share badges
        const badges1 = tool1.badges.map(b => b.type);
        const badges2 = tool2.badges.map(b => b.type);
        const commonBadges = badges1.filter(b => badges2.includes(b));

        if (commonBadges.length >= 2) return true;

        // Check if descriptions have common keywords
        const keywords1 = this.extractKeywords(tool1.description);
        const keywords2 = this.extractKeywords(tool2.description);
        const commonKeywords = keywords1.filter(k => keywords2.includes(k));

        return commonKeywords.length >= 2;
    }

    extractKeywords(text) {
        if (!text) return [];
        const stopWords = ['de', 'la', 'el', 'en', 'y', 'a', 'para', 'con', 'por', 'the', 'and', 'or', 'of', 'to', 'for'];
        return text.toLowerCase()
            .split(/\W+/)
            .filter(word => word.length > 3 && !stopWords.includes(word))
            .slice(0, 10);
    }

    shouldShowTool(tool) {
        // Check filters
        const hasActiveFilter = tool.badges.some(badge => 
            state.filters[badge.type]
        );

        if (tool.badges.length > 0 && !hasActiveFilter) return false;

        // Check search
        if (state.searchTerm) {
            const searchLower = state.searchTerm.toLowerCase();
            const osintCategory = (tool.osintCategory || '').toLowerCase();
            return tool.name.toLowerCase().includes(searchLower) ||
                   tool.category.toLowerCase().includes(searchLower) ||
                   osintCategory.includes(searchLower) ||
                   (tool.description && tool.description.toLowerCase().includes(searchLower));
        }

        return true;
    }

    renderGraph(nodes, links, animated = false) {
        // Render links
        const link = this.svg.selectAll('.link')
            .data(links)
            .join('path')
            .attr('class', d => `link ${d.type}`)
            .attr('stroke-dasharray', d => d.type === 'similarity' ? '5,5' : '0')
            .attr('marker-end', d => d.type === 'category-tool' ? 'url(#arrowhead)' : '');

        // Render nodes
        const node = this.svg.selectAll('.node')
            .data(nodes)
            .join('g')
            .attr('class', d => `node ${d.type}`)
            .call(this.drag());

        node.append('circle')
            .attr('r', d => d.radius);

        node.append('text')
            .attr('dy', d => d.radius + 15)
            .text(d => d.label.length > 20 ? d.label.substring(0, 17) + '...' : d.label);

        // Event listeners
        node
            .on('mouseenter', (event, d) => this.showTooltip(event, d))
            .on('mouseleave', () => this.hideTooltip())
            .on('click', (event, d) => this.handleNodeClick(event, d));

        // Position updates
        if (animated && state.simulation) {
            state.simulation.on('tick', () => {
                link.attr('d', d => this.linkArc(d));
                node.attr('transform', d => `translate(${d.x},${d.y})`);
            });
        } else {
            link.attr('d', d => this.linkArc(d));
            node.attr('transform', d => `translate(${d.fx || d.x},${d.fy || d.y})`);
        }

        this.updateStats(nodes, links);
    }

    linkArc(d) {
        const sourceX = d.source.fx || d.source.x;
        const sourceY = d.source.fy || d.source.y;
        const targetX = d.target.fx || d.target.x;
        const targetY = d.target.fy || d.target.y;

        return `M ${sourceX},${sourceY} L ${targetX},${targetY}`;
    }

    drag() {
        function dragstarted(event, d) {
            if (!event.active && state.simulation) state.simulation.alphaTarget(0.1).restart();
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event, d) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragended(event, d) {
            if (!event.active && state.simulation) state.simulation.alphaTarget(0);
            if (state.layout === 'force') {
                d.fx = null;
                d.fy = null;
            }
        }

        return d3.drag()
            .on('start', dragstarted)
            .on('drag', dragged)
            .on('end', dragended);
    }

    showTooltip(event, d) {
        const tooltip = document.getElementById('tooltip');
        
        if (d.type === 'root') {
            tooltip.innerHTML = `
                <h4>🕸️ ${d.label}</h4>
                <p>Nodo central del framework OSINT</p>
            `;
        } else if (d.type === 'category') {
            const visibleTools = (state.data?.tools || []).filter(tool =>
                (tool.osintCategory || tool.category) === d.id && this.shouldShowTool(tool)
            );

            tooltip.innerHTML = `
                <h4>📁 ${d.label}</h4>
                <p>Categoría del framework</p>
                <p><strong>Herramientas visibles:</strong> ${visibleTools.length}</p>
            `;
        } else if (d.type === 'tool') {
            const tool = d.data;
            const badgesHTML = tool.badges.map(b =>
                `<span class="badge badge-${b.type}">${b.label}</span>`
            ).join(' ');
            const osintCategory = tool.osintCategory || tool.category;
            const detailUrl = buildToolDetailsUrl(tool.name);
            const quickTips = tool.quickTips ? `<p class="tooltip-tip">💡 ${tool.quickTips}</p>` : '';
            const actionLinks = [
                tool.url ? `<a class="tooltip-link" href="${tool.url}" target="_blank" rel="noopener">Abrir sitio oficial</a>` : '',
                `<a class="tooltip-link" href="${detailUrl}">Ver ficha detallada</a>`
            ].filter(Boolean).join('');

            tooltip.innerHTML = `
                <h4>🔧 ${tool.name}</h4>
                ${tool.description ? `<p>${tool.description}</p>` : ''}
                ${osintCategory ? `<p><strong>Categoría OSINT:</strong> ${osintCategory}</p>` : ''}
                ${tool.url ? `<p><strong>URL:</strong> <a href="${tool.url}" target="_blank">${tool.url}</a></p>` : ''}
                ${badgesHTML ? `<div class="badges">${badgesHTML}</div>` : ''}
                ${actionLinks ? `<div class="tooltip-actions">${actionLinks}</div>` : ''}
                ${quickTips}
                <p class="tooltip-hint">Haz clic para abrir la ficha. Usa Alt+clic para ir directo al sitio.</p>
            `;
        }

        tooltip.style.left = `${event.pageX + 15}px`;
        tooltip.style.top = `${event.pageY + 15}px`;
        tooltip.classList.add('visible');

        // Highlight connected nodes
        this.highlightConnected(d);
    }

    hideTooltip() {
        const tooltip = document.getElementById('tooltip');
        tooltip.classList.remove('visible');
        this.clearHighlights();
    }

    highlightConnected(d) {
        this.svg.selectAll('.node').classed('dimmed', true);
        this.svg.selectAll('.link').classed('dimmed', true);

        this.svg.selectAll('.node')
            .filter(node => node.id === d.id)
            .classed('highlighted', true)
            .classed('dimmed', false);

        this.svg.selectAll('.link')
            .filter(link => 
                (link.source.id === d.id || link.target.id === d.id)
            )
            .classed('highlighted', true)
            .classed('dimmed', false)
            .each(function(link) {
                d3.select(`.node`).filter(n => n.id === link.source.id || n.id === link.target.id)
                    .classed('dimmed', false)
                    .classed('highlighted', true);
            });
    }

    clearHighlights() {
        this.svg.selectAll('.node').classed('highlighted', false).classed('dimmed', false);
        this.svg.selectAll('.link').classed('highlighted', false).classed('dimmed', false);
    }

    handleNodeClick(event, d) {
        if (d.type !== 'tool') return;

        const detailUrl = buildToolDetailsUrl(d.data.name);

        if (event.altKey && d.data.url) {
            window.open(d.data.url, '_blank');
            return;
        }

        if (event.metaKey || event.ctrlKey) {
            window.open(detailUrl, '_blank');
            return;
        }

        window.location.href = detailUrl;
    }

    updateStats(nodes, links) {
        const categories = nodes.filter(n => n.type === 'category').length;
        const tools = nodes.filter(n => n.type === 'tool').length;
        const connections = links.length;

        document.getElementById('categoryCount').textContent = categories;
        document.getElementById('toolCount').textContent = tools;
        document.getElementById('connectionCount').textContent = connections;
    }

    clear() {
        this.svg.selectAll('*').remove();
        if (state.simulation) {
            state.simulation.stop();
            state.simulation = null;
        }
    }

    zoomIn() {
        this.container.transition().call(state.zoom.scaleBy, 1.3);
    }

    zoomOut() {
        this.container.transition().call(state.zoom.scaleBy, 0.7);
    }

    resetZoom() {
        this.container.transition().call(
            state.zoom.transform,
            d3.zoomIdentity
        );
    }

    centerGraph() {
        const bounds = this.svg.node().getBBox();
        const fullWidth = this.width;
        const fullHeight = this.height;
        const width = bounds.width;
        const height = bounds.height;
        const midX = bounds.x + width / 2;
        const midY = bounds.y + height / 2;

        const scale = 0.8 / Math.max(width / fullWidth, height / fullHeight);
        const translate = [fullWidth / 2 - scale * midX, fullHeight / 2 - scale * midY];

        this.container.transition().duration(750).call(
            state.zoom.transform,
            d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
        );
    }
}

// ============================================
// UI Controllers
// ============================================
function initializeUI() {
    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) {
        console.error('❌ Elemento themeToggle no encontrado');
        return;
    }
    
    themeToggle.checked = state.theme === 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);

    themeToggle.addEventListener('change', (e) => {
        state.theme = e.target.checked ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem('theme', state.theme);
    });

    // Layout selector
    const layoutSelect = document.getElementById('layoutSelect');
    if (layoutSelect) {
        layoutSelect.value = state.layout;
        layoutSelect.addEventListener('change', (event) => {
            state.layout = event.target.value;
            localStorage.setItem('graphLayout', state.layout);
            renderGraph();
        });
    }

    // Search
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            state.searchTerm = e.target.value;
            renderGraph();
        });
    }

    // Filters
    document.querySelectorAll('.filter-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            state.filters[e.target.dataset.filter] = e.target.checked;
            renderGraph();
        });
    });

    // Graph controls
    const zoomIn = document.getElementById('zoomIn');
    const zoomOut = document.getElementById('zoomOut');
    const resetZoom = document.getElementById('resetZoom');
    const centerGraph = document.getElementById('centerGraph');
    
    if (zoomIn) zoomIn.addEventListener('click', () => graph.zoomIn());
    if (zoomOut) zoomOut.addEventListener('click', () => graph.zoomOut());
    if (resetZoom) resetZoom.addEventListener('click', () => graph.resetZoom());
    if (centerGraph) centerGraph.addEventListener('click', () => graph.centerGraph());

    setupDataImportControls();
}

// ============================================
// Data Import Helpers
// ============================================
function setupDataImportControls() {
    const fileInput = document.getElementById('dataFileInput');
    const urlInput = document.getElementById('sheetUrlInput');
    const loadButton = document.getElementById('loadSheetBtn');

    if (fileInput) {
        fileInput.addEventListener('change', async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;

            await handleFileImport(file);
            event.target.value = '';
        });
    }

    if (loadButton && urlInput) {
        loadButton.addEventListener('click', async () => {
            const url = urlInput.value.trim();
            if (!url) {
                updateDataSourceStatus('⚠️ Ingresa un enlace válido para cargar datos.', true);
                return;
            }

            loadButton.disabled = true;
            const success = await handleUrlImport(url);
            loadButton.disabled = false;

            if (success) {
                urlInput.value = '';
            }
        });

        urlInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                loadButton.click();
            }
        });
    }
}

async function handleFileImport(file) {
    const extension = getExtensionFromName(file.name);

    if (isExcelExtension(extension)) {
        return importDataset(async () => {
            const buffer = await file.arrayBuffer();
            const parser = new ExcelParser(file.name);
            return parser.parseFromArrayBuffer(buffer);
        }, `el archivo ${file.name}`);
    }

    if (isCsvExtension(extension)) {
        return importDataset(async () => {
            const text = await file.text();
            const parser = new CSVParser(file.name);
            const rows = parser.parseCSV(text);
            return parser.processData(rows);
        }, `el archivo ${file.name}`);
    }

    updateDataSourceStatus('⚠️ Tipo de archivo no soportado. Usa CSV, XLSX o XLS.', true);
    return false;
}

async function handleUrlImport(url) {
    const description = getSourceLabelFromUrl(url);

    return importDataset(() => fetchDatasetFromUrl(url, description), description);
}

async function importDataset(loader, description) {
    showLoadingOverlay(`Procesando datos desde ${description}...`);

    try {
        const parsedData = await loader();
        if (!parsedData || !Array.isArray(parsedData.tools) || parsedData.tools.length === 0) {
            throw new Error('No se encontraron herramientas en la hoja.');
        }

        state.data = applyOsintStructure(parsedData);
        renderGraph();
        updateDataSourceStatus(`✅ Datos cargados desde ${description}.`);
        console.log(`✅ Dataset actualizado desde ${description}`, state.data);
        return true;
    } catch (error) {
        console.error('❌ Error al importar datos:', error);
        updateDataSourceStatus(`⚠️ ${error.message}`, true);
        return false;
    } finally {
        hideLoadingOverlay();
    }
}

function buildToolDetailsUrl(toolName) {
    const detailUrl = new URL('details.html', window.location.origin);
    if (toolName) {
        detailUrl.searchParams.set('tool', toolName);
    }
    return detailUrl.toString();
}

function updateDataSourceStatus(message, isError = false) {
    const statusEl = document.getElementById('dataSourceStatus');
    if (!statusEl) return;

    statusEl.textContent = message;
    if (isError) {
        statusEl.classList.add('error');
    } else {
        statusEl.classList.remove('error');
    }
}

function showLoadingOverlay(message = 'Cargando herramientas...') {
    const loadingEl = document.getElementById('loadingIndicator');
    if (!loadingEl) return;

    let textEl = loadingEl.querySelector('p');
    if (!textEl) {
        loadingEl.innerHTML = `
            <div class="spinner"></div>
            <p>${message}</p>
        `;
        textEl = loadingEl.querySelector('p');
    }

    textEl.textContent = message;
    loadingEl.classList.remove('hidden');
}

function hideLoadingOverlay() {
    const loadingEl = document.getElementById('loadingIndicator');
    if (!loadingEl) return;
    loadingEl.classList.add('hidden');
}

// ============================================
// Main Application
// ============================================
let graph;

function renderGraph() {
    if (!state.data || !graph) return;

    if (state.layout === 'force') {
        graph.renderForce(state.data);
    } else if (state.layout === 'radial') {
        graph.renderRadial(state.data);
    } else {
        graph.renderFramework(state.data);
    }
}

async function initialize() {
    try {
        console.log('🚀 Iniciando aplicación...');
        showLoadingOverlay('Cargando dataset por defecto...');

        // Check if libraries are loaded
        if (typeof d3 === 'undefined') {
            throw new Error('D3.js no se cargó correctamente');
        }
        if (typeof XLSX === 'undefined') {
            throw new Error('SheetJS (XLSX) no se cargó correctamente');
        }
        console.log('✅ Librerías cargadas');

        // Initialize graph and UI
        graph = new GraphRenderer('graphSvg');
        initializeUI();
        console.log('✅ UI inicializada');

        await loadDefaultDataset();

        hideLoadingOverlay();

    } catch (error) {
        console.error('❌ Error de inicialización:', error);

        // Show error in UI
        const loadingEl = document.getElementById('loadingIndicator');
        if (loadingEl) {
            loadingEl.classList.remove('hidden');
            loadingEl.innerHTML = `
                <div style="color: white; text-align: center; padding: 2rem;">
                    <h2>⚠️ Error al cargar la aplicación</h2>
                    <p style="margin-top: 1rem;">${error.message}</p>
                    <p style="margin-top: 1rem; font-size: 0.9rem;">Revisa la consola del navegador para más detalles (F12)</p>
                </div>
            `;
        }
    }
}

async function loadDefaultDataset() {
    const sourceLabel = DEFAULT_DATASET?.label || 'la hoja de cálculo compartida';
    const sourceUrl = DEFAULT_DATASET?.url || buildGoogleSheetCsvUrl(DEFAULT_GOOGLE_SHEET.sheetId, DEFAULT_GOOGLE_SHEET.gid);
    const fallbackLabel = DEFAULT_DATASET_FALLBACK?.label || 'la copia local de respaldo';
    const fallbackUrl = DEFAULT_DATASET_FALLBACK?.url || null;

    console.log(`📊 Intentando sincronizar desde ${sourceLabel}...`);
    updateDataSourceStatus(`🔄 Sincronizando con ${sourceLabel}...`);

    let parsedData = null;
    let usedFallback = false;

    try {
        parsedData = await fetchDatasetFromUrl(sourceUrl, sourceLabel);
    } catch (error) {
        console.warn('⚠️ No se pudo leer la hoja remota:', error);

        if (!fallbackUrl) {
            updateDataSourceStatus(`⚠️ ${error.message}`, true);
            throw error;
        }

        updateDataSourceStatus(`⚠️ ${error.message}. Cargando ${fallbackLabel}...`, true);
        try {
            parsedData = await fetchDatasetFromUrl(fallbackUrl, fallbackLabel);
            usedFallback = true;
        } catch (fallbackError) {
            console.error('❌ También falló el respaldo local:', fallbackError);
            updateDataSourceStatus(`❌ ${fallbackError.message}`, true);
            throw fallbackError;
        }
    }

    const enhanced = applyOsintStructure(parsedData);

    if (!enhanced.tools || enhanced.tools.length === 0) {
        throw new Error('No se encontraron herramientas en el dataset por defecto.');
    }

    state.data = enhanced;
    console.log(`✅ Datos cargados desde ${usedFallback ? fallbackLabel : sourceLabel}`);
    console.log(`   📁 Categorías originales: ${state.data.categories.length}`);
    console.log(`   🧭 Categorías OSINT en uso: ${state.data.structure.categories.length}`);
    console.log(`   🔧 Herramientas: ${state.data.tools.length}`);

    renderGraph();
    updateDataSourceStatus(usedFallback
        ? `♻️ Datos cargados desde ${fallbackLabel}.`
        : `📡 Datos sincronizados desde ${sourceLabel}.`
    );
}

// Handle window resize
window.addEventListener('resize', () => {
    if (graph) {
        graph.width = document.getElementById('graphSvg').clientWidth;
        graph.height = document.getElementById('graphSvg').clientHeight;
        renderGraph();
    }
});

// Start application
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM cargado');
    
    // Wait for D3 to load
    const checkLibraries = setInterval(() => {
        if (typeof d3 !== 'undefined' && typeof XLSX !== 'undefined') {
            clearInterval(checkLibraries);
            console.log('📚 Librerías cargadas, iniciando...');
            initialize();
        }
    }, 100);

    // Timeout after 10 seconds
    setTimeout(() => {
        if (typeof d3 === 'undefined' || typeof XLSX === 'undefined') {
            clearInterval(checkLibraries);
            const loadingEl = document.getElementById('loadingIndicator');
            if (loadingEl) {
                loadingEl.innerHTML = `
                    <div style="color: white; text-align: center; padding: 2rem;">
                        <h2>⚠️ Error al cargar librerías</h2>
                        <p style="margin-top: 1rem;">D3.js: ${typeof d3 !== 'undefined' ? '✅' : '❌'}</p>
                        <p style="margin-top: 0.5rem;">XLSX: ${typeof XLSX !== 'undefined' ? '✅' : '❌'}</p>
                        <p style="margin-top: 1rem;">Verifica tu conexión a internet</p>
                    </div>
                `;
            }
        }
    }, 10000);
});

console.log('%c🔍 OSINT & Pentesting Framework - Graph View', 'font-size: 20px; font-weight: bold; color: #3498db;');
console.log('%cPowered by D3.js + Vanilla JavaScript', 'font-size: 12px; color: #95a5a6;');
