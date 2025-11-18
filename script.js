// ============================================
// OSINT & Pentesting Framework - Graph View
// ============================================

// Global State
const state = {
    data: null,
    layout: 'radial', // 'radial' or 'force'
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

const EXCEL_EXTENSIONS = ['xlsx', 'xls'];
const CSV_EXTENSIONS = ['csv'];

// ============================================
// OSINT Framework Structure Configuration
// ============================================
const OSINT_STRUCTURE = {
    root: 'OSINT Framework',
    fallback: 'General Research',
    categories: [
        'Username',
        'Email Address',
        'Domain Name',
        'IP & MAC Address',
        'Images / Videos / Docs',
        'Social Networks',
        'Instant Messaging',
        'People Search Engines',
        'Dating',
        'Telephone Numbers',
        'Public Records',
        'Business Records',
        'Transportation',
        'Geolocation Tools / Maps',
        'Search Engines',
        'Forums / Blogs / IRC',
        'Language Translation',
        'Metadata',
        'Email Search',
        'Terrorism',
        'Dark Web',
        'Digital Currency',
        'Exploits & Advisories',
        'Encoding / Decoding',
        'Wireless Networks',
        'Malicious File Analysis',
        'OpSec',
        'Documentation / Evidence Capture',
        'Training',
        'General Research'
    ]
};

const OSINT_CATEGORY_RULES = [
    { category: 'Username', keywords: [/usuario/i, /username/i, /perfil/i, /cuenta/i] },
    { category: 'Email Address', keywords: [/email/i, /correo/i, /mail/i] },
    { category: 'Domain Name', keywords: [/dominio/i, /domain/i, /whois/i, /dns/i, /subdominio/i] },
    { category: 'IP & MAC Address', keywords: [/\bip\b/i, /mac/i, /address/i] },
    { category: 'Images / Videos / Docs', keywords: [/imagen/i, /image/i, /video/i, /document/i, /documento/i, /foca/i] },
    { category: 'Social Networks', keywords: [/social/i, /redes/i, /facebook/i, /twitter/i, /instagram/i] },
    { category: 'Instant Messaging', keywords: [/telegram/i, /whatsapp/i, /messaging/i, /chat/i] },
    { category: 'People Search Engines', keywords: [/persona/i, /people/i, /busqueda/i, /hunter/i] },
    { category: 'Dating', keywords: [/dating/i, /citas/i] },
    { category: 'Telephone Numbers', keywords: [/telefono/i, /phone/i, /sms/i, /celular/i] },
    { category: 'Public Records', keywords: [/public/i, /registro/i, /gobierno/i] },
    { category: 'Business Records', keywords: [/empresa/i, /business/i, /compani[aá]/i, /negocio/i] },
    { category: 'Transportation', keywords: [/transporte/i, /vehiculo/i, /vehículo/i, /placa/i, /vuelo/i] },
    { category: 'Geolocation Tools / Maps', keywords: [/geo/i, /mapa/i, /map/i, /gps/i, /ubicaci/i] },
    { category: 'Search Engines', keywords: [/buscador/i, /google/i, /bing/i, /dork/i, /shodan/i] },
    { category: 'Forums / Blogs / IRC', keywords: [/foro/i, /forum/i, /blog/i, /irc/i, /reddit/i] },
    { category: 'Language Translation', keywords: [/traducci/i, /idioma/i, /translate/i, /lengua/i] },
    { category: 'Metadata', keywords: [/metadata/i, /metadato/i, /exif/i] },
    { category: 'Email Search', keywords: [/emailrep/i, /email lookup/i, /hunter/i] },
    { category: 'Terrorism', keywords: [/terror/i, /radical/i] },
    { category: 'Dark Web', keywords: [/dark web/i, /tor/i, /onion/i] },
    { category: 'Digital Currency', keywords: [/bitcoin/i, /crypto/i, /moneda/i, /currency/i] },
    { category: 'Exploits & Advisories', keywords: [/exploit/i, /cve/i, /advisory/i, /pentest/i, /vulnerab/i] },
    { category: 'Encoding / Decoding', keywords: [/encode/i, /decode/i, /hash/i, /base64/i] },
    { category: 'Wireless Networks', keywords: [/wifi/i, /wireless/i, /bluetooth/i] },
    { category: 'Malicious File Analysis', keywords: [/malware/i, /virus/i, /archivo malicioso/i] },
    { category: 'OpSec', keywords: [/opsec/i, /privaci/i, /anonim/i] },
    { category: 'Documentation / Evidence Capture', keywords: [/documentar/i, /evidencia/i, /captura/i, /screenshot/i] },
    { category: 'Training', keywords: [/training/i, /curso/i, /capacitaci/i, /platzi/i] }
];

function mapToolToOsintCategory(tool) {
    const baseCategory = (tool.category || '').trim();

    if (OSINT_STRUCTURE.categories.includes(baseCategory)) {
        return baseCategory;
    }

    const haystack = `${tool.category} ${tool.description} ${tool.name}`.toLowerCase();

    for (const rule of OSINT_CATEGORY_RULES) {
        if (rule.keywords.some(keyword => keyword.test(haystack))) {
            return rule.category;
        }
    }

    return OSINT_STRUCTURE.fallback;
}

function applyOsintStructure(data) {
    const enhancedTools = data.tools.map(tool => ({
        ...tool,
        osintCategory: mapToolToOsintCategory(tool)
    }));

    return {
        ...data,
        tools: enhancedTools,
        structure: {
            root: OSINT_STRUCTURE.root,
            fallback: OSINT_STRUCTURE.fallback,
            categories: Array.from(new Set(OSINT_STRUCTURE.categories))
        }
    };
}

// ============================================
// CSV Parser - Intelligent Column Detection
// ============================================
class CSVParser {
    constructor(filePath) {
        this.filePath = filePath;
    }

    async parse() {
        try {
            console.log(`📂 Cargando archivo: ${this.filePath}`);
            const response = await fetch(this.filePath);
            
            if (!response.ok) {
                throw new Error(`No se pudo cargar el archivo: ${response.status} ${response.statusText}`);
            }
            
            console.log('✅ Archivo descargado');
            const text = await response.text();
            const rows = this.parseCSV(text);
            console.log(`📊 Filas leídas: ${rows.length}`);

            return this.processData(rows);
        } catch (error) {
            console.error('❌ Error al parsear CSV:', error);
            throw error;
        }
    }

    parseCSV(text) {
        const lines = text.split('\n');
        const result = [];
        
        for (let line of lines) {
            if (!line.trim()) continue;
            // Simple CSV parser (handles commas and quotes)
            const row = [];
            let current = '';
            let inQuotes = false;
            
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                
                if (char === '"') {
                    inQuotes = !inQuotes;
                } else if (char === ',' && !inQuotes) {
                    row.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            }
            row.push(current.trim());
            result.push(row);
        }
        
        return result;
    }

    processData(rawData) {
        if (rawData.length === 0) return { tools: [], categories: [] };

        const headers = rawData[0].map(h => String(h).toLowerCase().trim());
        console.log('📋 Columnas detectadas:', headers);
        
        const columnMap = this.detectColumns(headers);
        console.log('🔍 Mapeo de columnas:', columnMap);

        const tools = [];
        const categoriesSet = new Set();

        for (let i = 1; i < rawData.length; i++) {
            const row = rawData[i];
            if (!row || row.length === 0) continue;

            const tool = this.createToolObject(row, columnMap);
            if (tool.name && tool.name.length > 1) {
                tools.push(tool);
                if (tool.category) categoriesSet.add(tool.category);
            }
        }

        console.log(`✅ Procesadas ${tools.length} herramientas en ${categoriesSet.size} categorías`);

        return {
            tools,
            categories: Array.from(categoriesSet)
        };
    }

    detectColumns(headers) {
        const map = {};

        headers.forEach((header, index) => {
            // Nombre de herramienta
            if (/herramienta|tool|nombre/i.test(header)) {
                map.name = index;
            }
            // Categoría
            else if (/categor[ií]a|category|tipo|type/i.test(header)) {
                map.category = index;
            }
            // URL/Link (puede estar en "Herramienta" si contiene http)
            else if (/url|link|enlace|sitio|web/i.test(header)) {
                map.url = index;
            }
            // Descripción
            else if (/descripci[oó]n|description|desc|ejemplo/i.test(header)) {
                map.description = index;
            }
            // Estado/Vigencia
            else if (/vigente|estado|status|activ/i.test(header)) {
                map.status = index;
            }
            // Tipo de pago
            else if (/pago|paid|precio|price|cost/i.test(header)) {
                map.access = index;
            }
            // Dónde se puede usar
            else if (/d[oó]nde|where|plataforma|platform/i.test(header)) {
                map.platform = index;
            }
        });

        return map;
    }

    createToolObject(row, columnMap) {
        let name = this.getCellValue(row, columnMap.name);
        let url = '';
        
        // Si el nombre contiene URL, extraerla
        if (name && name.includes('http')) {
            url = name;
            // Extraer nombre del dominio
            try {
                const urlObj = new URL(name);
                name = urlObj.hostname.replace('www.', '');
            } catch (e) {
                // Si falla, usar el nombre tal cual
            }
        }
        
        const tool = {
            name: name || '',
            category: this.getCellValue(row, columnMap.category) || 'Sin Categoría',
            url: url || this.getCellValue(row, columnMap.url),
            description: this.getCellValue(row, columnMap.description),
            status: this.getCellValue(row, columnMap.status),
            access: this.getCellValue(row, columnMap.access),
            platform: this.getCellValue(row, columnMap.platform),
            badges: []
        };

        // Detect badges automatically
        tool.badges = this.detectBadges(tool);

        return tool;
    }

    getCellValue(row, index) {
        if (index === undefined || index === null) return '';
        const value = row[index];
        return value ? String(value).trim() : '';
    }

    detectBadges(tool) {
        const badges = [];
        const allText = `${tool.status} ${tool.access} ${tool.platform} ${tool.description}`.toLowerCase();

        // Status - Vigente
        if (/true|vigente|activ[oa]|active|s[ií]|✅/i.test(tool.status)) {
            badges.push({ type: 'active', label: 'Activa' });
        } else if (/false|no vigente|inactiv[oa]|inactive|no|🔲/i.test(tool.status)) {
            badges.push({ type: 'inactive', label: 'Inactiva' });
        }

        // Access type - Pago
        if (/true|pago|paid|premium|s[ií]|✅/i.test(tool.access)) {
            badges.push({ type: 'paid', label: 'Pago' });
        } else if (/false|gratis|free|no|🔲/i.test(tool.access)) {
            badges.push({ type: 'free', label: 'Gratis' });
        }

        // Registration
        if (/registro|registration|sign[\s-]?up|cuenta|account/i.test(allText)) {
            badges.push({ type: 'registration', label: 'Registro' });
        }

        // Obsolete
        if (/obsolet[oa]|obsolete|deprecated|descontinuad[oa]/i.test(allText)) {
            badges.push({ type: 'obsolete', label: 'Obsoleta' });
        }

        return badges;
    }
}

// ============================================
// Excel Parser - Intelligent Column Detection (LEGACY - KEPT FOR COMPATIBILITY)
// ============================================
class ExcelParser {
    constructor(filePath, sheetName) {
        this.filePath = filePath;
        this.sheetName = sheetName;
    }

    async parse() {
        try {
            console.log(`📂 Cargando archivo: ${this.filePath}`);
            const response = await fetch(this.filePath);

            if (!response.ok) {
                throw new Error(`No se pudo cargar el archivo: ${response.status} ${response.statusText}`);
            }

            console.log('✅ Archivo descargado');
            const arrayBuffer = await response.arrayBuffer();
            console.log(`📦 Tamaño del archivo: ${arrayBuffer.byteLength} bytes`);

            return await this.parseFromArrayBuffer(arrayBuffer);
        } catch (error) {
            console.error('❌ Error al parsear Excel:', error);
            throw error;
        }
    }

    async parseFromArrayBuffer(arrayBuffer) {
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        console.log(`📋 Pestañas disponibles: ${workbook.SheetNames.join(', ')}`);

        const rawData = this.extractRowsFromWorkbook(workbook);
        console.log(`📊 Filas leídas: ${rawData.length}`);

        return this.processData(rawData);
    }

    extractRowsFromWorkbook(workbook) {
        if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
            throw new Error('El archivo Excel no contiene pestañas.');
        }

        const sheetName = this.resolveSheetName(workbook);
        console.log(`✅ Leyendo pestaña: ${sheetName}`);
        const worksheet = workbook.Sheets[sheetName];
        return XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    }

    resolveSheetName(workbook) {
        if (this.sheetName && workbook.SheetNames.includes(this.sheetName)) {
            return this.sheetName;
        }

        if (this.sheetName && !workbook.SheetNames.includes(this.sheetName)) {
            console.warn(`⚠️ La pestaña "${this.sheetName}" no existe. Usando "${workbook.SheetNames[0]}"`);
        }

        return workbook.SheetNames[0];
    }

    processData(rawData) {
        if (rawData.length === 0) return { tools: [], categories: [] };

        const headers = rawData[0].map(h => String(h).toLowerCase().trim());
        const columnMap = this.detectColumns(headers);

        const tools = [];
        const categoriesSet = new Set();

        for (let i = 1; i < rawData.length; i++) {
            const row = rawData[i];
            if (!row || row.length === 0) continue;

            const tool = this.createToolObject(row, columnMap);
            if (tool.name) {
                tools.push(tool);
                if (tool.category) categoriesSet.add(tool.category);
            }
        }

        return {
            tools,
            categories: Array.from(categoriesSet)
        };
    }

    detectColumns(headers) {
        const map = {};

        headers.forEach((header, index) => {
            // Nombre de herramienta
            if (/nombre|name|tool|herramienta/i.test(header)) {
                map.name = index;
            }
            // Categoría
            else if (/categor[ií]a|category|tipo|type/i.test(header)) {
                map.category = index;
            }
            // URL/Link
            else if (/url|link|enlace|sitio|web/i.test(header)) {
                map.url = index;
            }
            // Descripción
            else if (/descripci[oó]n|description|desc|info/i.test(header)) {
                map.description = index;
            }
            // Estado
            else if (/estado|status|state|activ/i.test(header)) {
                map.status = index;
            }
            // Tipo de acceso
            else if (/acceso|access|precio|price|cost/i.test(header)) {
                map.access = index;
            }
            // Tags adicionales
            else if (/tag|etiqueta|label/i.test(header)) {
                map.tags = index;
            }
        });

        return map;
    }

    createToolObject(row, columnMap) {
        const tool = {
            name: this.getCellValue(row, columnMap.name),
            category: this.getCellValue(row, columnMap.category) || 'Sin Categoría',
            url: this.getCellValue(row, columnMap.url),
            description: this.getCellValue(row, columnMap.description),
            status: this.getCellValue(row, columnMap.status),
            access: this.getCellValue(row, columnMap.access),
            tags: this.getCellValue(row, columnMap.tags),
            badges: []
        };

        // Detect badges automatically
        tool.badges = this.detectBadges(tool);

        return tool;
    }

    getCellValue(row, index) {
        if (index === undefined || index === null) return '';
        const value = row[index];
        return value ? String(value).trim() : '';
    }

    detectBadges(tool) {
        const badges = [];
        const allText = `${tool.status} ${tool.access} ${tool.tags} ${tool.description}`.toLowerCase();

        // Access type
        if (/gratis|free|libre/i.test(allText)) badges.push({ type: 'free', label: 'Gratis' });
        if (/pago|paid|premium|subscription/i.test(allText)) badges.push({ type: 'paid', label: 'Pago' });
        if (/registro|registration|sign[\s-]?up/i.test(allText)) badges.push({ type: 'registration', label: 'Registro' });

        // Status
        if (/activ[oa]|active|online|funcionando/i.test(allText)) badges.push({ type: 'active', label: 'Activa' });
        if (/inactiv[oa]|inactive|offline|down/i.test(allText)) badges.push({ type: 'inactive', label: 'Inactiva' });
        if (/obsolet[oa]|obsolete|deprecated|descontinuad[oa]/i.test(allText)) badges.push({ type: 'obsolete', label: 'Obsoleta' });

        return badges;
    }
}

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

        return { nodes, links, categoryOrder };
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
            // Don't keep node fixed after drag in force mode, only in radial
            if (state.layout === 'radial') {
                // Keep fixed
            } else {
                // Release in force mode so it settles naturally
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

            tooltip.innerHTML = `
                <h4>🔧 ${tool.name}</h4>
                ${tool.description ? `<p>${tool.description}</p>` : ''}
                ${osintCategory ? `<p><strong>Categoría OSINT:</strong> ${osintCategory}</p>` : ''}
                ${tool.url ? `<p><strong>URL:</strong> <a href="${tool.url}" target="_blank">${tool.url}</a></p>` : ''}
                ${badgesHTML ? `<div class="badges">${badgesHTML}</div>` : ''}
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
        if (d.type === 'tool' && d.data.url) {
            window.open(d.data.url, '_blank');
        }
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

    // Layout toggle
    const layoutToggle = document.getElementById('layoutToggle');
    if (layoutToggle) {
        layoutToggle.addEventListener('click', () => {
            state.layout = state.layout === 'radial' ? 'force' : 'radial';
            layoutToggle.textContent = 
                state.layout === 'radial' ? '🔄 Force Layout' : '🔄 Radial Layout';
            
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

    return importDataset(async () => {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`No se pudo descargar el archivo (${response.status})`);
        }

        const contentType = response.headers.get('content-type') || '';
        const extension = getExtensionFromName(url);

        if (shouldParseAsExcel(extension, contentType)) {
            const buffer = await response.arrayBuffer();
            const parser = new ExcelParser(url);
            return parser.parseFromArrayBuffer(buffer);
        }

        const text = await response.text();
        const parser = new CSVParser(url);
        const rows = parser.parseCSV(text);
        return parser.processData(rows);
    }, description);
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

function getExtensionFromName(name) {
    if (!name) return '';
    const cleanName = name.split('?')[0].split('#')[0];
    const parts = cleanName.split('.');
    if (parts.length < 2) return '';
    return parts.pop().toLowerCase();
}

function isExcelExtension(extension) {
    return EXCEL_EXTENSIONS.includes((extension || '').toLowerCase());
}

function isCsvExtension(extension) {
    return CSV_EXTENSIONS.includes((extension || '').toLowerCase());
}

function shouldParseAsExcel(extension, contentType = '') {
    if (isExcelExtension(extension)) return true;
    const normalized = contentType.toLowerCase();
    return normalized.includes('spreadsheetml') || normalized.includes('ms-excel');
}

function getSourceLabelFromUrl(url) {
    try {
        const parsed = new URL(url);
        return `la URL ${parsed.hostname}`;
    } catch (error) {
        return 'la URL proporcionada';
    }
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

    if (state.layout === 'radial') {
        graph.renderRadial(state.data);
    } else {
        graph.renderForce(state.data);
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
    console.log('📊 Cargando datos por defecto...');
    const parser = new CSVParser('data/PVVC - Pentesting - Platzi - Inteligencia.csv');
    const parsedData = await parser.parse();
    const enhanced = applyOsintStructure(parsedData);

    if (!enhanced.tools || enhanced.tools.length === 0) {
        throw new Error('No se encontraron herramientas en el dataset por defecto.');
    }

    state.data = enhanced;
    console.log('✅ Datos cargados:', state.data);
    console.log(`   📁 Categorías originales: ${state.data.categories.length}`);
    console.log(`   🧭 Categorías OSINT en uso: ${state.data.structure.categories.length}`);
    console.log(`   🔧 Herramientas: ${state.data.tools.length}`);

    renderGraph();
    updateDataSourceStatus('📄 Dataset por defecto cargado (CSV interno).');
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
