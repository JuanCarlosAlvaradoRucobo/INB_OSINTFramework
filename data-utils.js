(function(global) {
    const EXCEL_EXTENSIONS = ['xlsx', 'xls'];
    const CSV_EXTENSIONS = ['csv'];

    const DEFAULT_GOOGLE_SHEET = Object.freeze({
        sheetId: '1IFVGLdLey2lzLoaUOOkxnx1lAfdVtJGn1lpjkzgpL-Y',
        gid: '136194715',
        label: 'Google Sheets pública (Herramientas OSINT)'
    });

    function buildGoogleSheetCsvUrl(sheetId, gid) {
        if (!sheetId) {
            throw new Error('sheetId es requerido para construir la URL de Google Sheets');
        }

        const resolvedGid = typeof gid === 'string' || typeof gid === 'number'
            ? gid
            : '0';

        return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${resolvedGid}`;
    }

    const DEFAULT_DATASET_SOURCE = Object.freeze({
        ...DEFAULT_GOOGLE_SHEET,
        url: buildGoogleSheetCsvUrl(DEFAULT_GOOGLE_SHEET.sheetId, DEFAULT_GOOGLE_SHEET.gid),
        fallback: Object.freeze({
            label: 'Copia local segura (sin conexión)',
            url: 'data/osint-framework-cache.csv'
        })
    });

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

    function normalizeToolName(name = '') {
        return name ? name.trim().toLowerCase() : '';
    }

    function findToolEnrichment(name) {
        if (!name || !global.TOOL_ENRICHMENT) return null;
        const normalized = normalizeToolName(name);
        const dataset = global.TOOL_ENRICHMENT;

        if (dataset[normalized]) {
            return dataset[normalized];
        }

        for (const entryKey of Object.keys(dataset)) {
            const entry = dataset[entryKey];
            const aliases = entry.aliases || [];
            if (aliases.some(alias => normalizeToolName(alias) === normalized)) {
                return entry;
            }
        }

        return null;
    }

    function enrichToolData(tool) {
        const enrichment = findToolEnrichment(tool.name || tool.url);
        if (!enrichment) {
            return tool;
        }

        const mergedBadges = Array.isArray(tool.badges) ? tool.badges.slice() : [];
        const mergedTags = Array.from(new Set([...(tool.tags || []), ...(enrichment.tags || [])]));

        return {
            ...tool,
            name: enrichment.displayName || tool.name,
            category: tool.category || enrichment.category || OSINT_STRUCTURE.fallback,
            osintCategory: tool.osintCategory || enrichment.osintCategory || enrichment.category || tool.category,
            description: tool.description || enrichment.summary,
            url: tool.url || enrichment.website,
            manual: tool.manual && tool.manual.length ? tool.manual : enrichment.manual || [],
            sources: tool.sources && tool.sources.length ? tool.sources : enrichment.sources || [],
            quickTips: tool.quickTips || enrichment.quickTips || '',
            tags: mergedTags,
            badges: mergedBadges
        };
    }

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
        const enhancedTools = (data.tools || []).map(tool => {
            const osintCategory = mapToolToOsintCategory(tool);
            return enrichToolData({
                ...tool,
                osintCategory
            });
        });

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
                if (/herramienta|tool|nombre/i.test(header)) {
                    map.name = index;
                } else if (/categor[ií]a|category|tipo|type/i.test(header)) {
                    map.category = index;
                } else if (/url|link|enlace|sitio|web/i.test(header)) {
                    map.url = index;
                } else if (/descripci[oó]n|description|desc|ejemplo/i.test(header)) {
                    map.description = index;
                } else if (/vigente|estado|status|activ/i.test(header)) {
                    map.status = index;
                } else if (/pago|paid|precio|price|cost/i.test(header)) {
                    map.access = index;
                } else if (/d[oó]nde|where|plataforma|platform/i.test(header)) {
                    map.platform = index;
                }
            });

            return map;
        }

        createToolObject(row, columnMap) {
            let name = this.getCellValue(row, columnMap.name);
            let url = '';

            if (name && name.includes('http')) {
                url = name;
                try {
                    const urlObj = new URL(name);
                    name = urlObj.hostname.replace('www.', '');
                } catch (e) {
                    // Ignorar errores de parseo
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

            if (/true|vigente|activ[oa]|active|s[ií]|✅/i.test(tool.status)) {
                badges.push({ type: 'active', label: 'Activa' });
            } else if (/false|no vigente|inactiv[oa]|inactive|no|🔲/i.test(tool.status)) {
                badges.push({ type: 'inactive', label: 'Inactiva' });
            }

            if (/true|pago|paid|premium|s[ií]|✅/i.test(tool.access)) {
                badges.push({ type: 'paid', label: 'Pago' });
            } else if (/false|gratis|free|no|🔲/i.test(tool.access)) {
                badges.push({ type: 'free', label: 'Gratis' });
            }

            if (/registro|registration|sign[\s-]?up|cuenta|account/i.test(allText)) {
                badges.push({ type: 'registration', label: 'Registro' });
            }

            if (/obsolet[oa]|obsolete|deprecated|descontinuad[oa]/i.test(allText)) {
                badges.push({ type: 'obsolete', label: 'Obsoleta' });
            }

            return badges;
        }
    }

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
                if (/nombre|name|tool|herramienta/i.test(header)) {
                    map.name = index;
                } else if (/categor[ií]a|category|tipo|type/i.test(header)) {
                    map.category = index;
                } else if (/url|link|enlace|sitio|web/i.test(header)) {
                    map.url = index;
                } else if (/descripci[oó]n|description|desc|info/i.test(header)) {
                    map.description = index;
                } else if (/estado|status|state|activ/i.test(header)) {
                    map.status = index;
                } else if (/acceso|access|precio|price|cost/i.test(header)) {
                    map.access = index;
                } else if (/tag|etiqueta|label/i.test(header)) {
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

            if (/gratis|free|libre/i.test(allText)) badges.push({ type: 'free', label: 'Gratis' });
            if (/pago|paid|premium|subscription/i.test(allText)) badges.push({ type: 'paid', label: 'Pago' });
            if (/registro|registration|sign[\s-]?up/i.test(allText)) badges.push({ type: 'registration', label: 'Registro' });

            if (/activ[oa]|active|online|funcionando/i.test(allText)) badges.push({ type: 'active', label: 'Activa' });
            if (/inactiv[oa]|inactive|offline|down/i.test(allText)) badges.push({ type: 'inactive', label: 'Inactiva' });
            if (/obsolet[oa]|obsolete|deprecated|descontinuad[oa]/i.test(allText)) badges.push({ type: 'obsolete', label: 'Obsoleta' });

            return badges;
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

    async function fetchDatasetFromUrl(url, description = 'la fuente remota') {
        if (!url) {
            throw new Error('La URL del dataset no está configurada.');
        }

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`No se pudo descargar datos desde ${description} (${response.status})`);
        }

        const contentType = response.headers.get('content-type') || '';
        const extension = getExtensionFromName(url);

        if (shouldParseAsExcel(extension, contentType)) {
            const buffer = await response.arrayBuffer();
            const parser = new ExcelParser(description);
            return parser.parseFromArrayBuffer(buffer);
        }

        const text = await response.text();
        const parser = new CSVParser(description);
        const rows = parser.parseCSV(text);
        return parser.processData(rows);
    }

    global.EXCEL_EXTENSIONS = EXCEL_EXTENSIONS;
    global.CSV_EXTENSIONS = CSV_EXTENSIONS;
    global.DEFAULT_GOOGLE_SHEET = DEFAULT_GOOGLE_SHEET;
    global.DEFAULT_DATASET_SOURCE = DEFAULT_DATASET_SOURCE;
    global.OSINT_STRUCTURE = OSINT_STRUCTURE;
    global.OSINT_CATEGORY_RULES = OSINT_CATEGORY_RULES;
    global.normalizeToolName = normalizeToolName;
    global.findToolEnrichment = findToolEnrichment;
    global.enrichToolData = enrichToolData;
    global.mapToolToOsintCategory = mapToolToOsintCategory;
    global.applyOsintStructure = applyOsintStructure;
    global.CSVParser = CSVParser;
    global.ExcelParser = ExcelParser;
    global.getExtensionFromName = getExtensionFromName;
    global.isExcelExtension = isExcelExtension;
    global.isCsvExtension = isCsvExtension;
    global.shouldParseAsExcel = shouldParseAsExcel;
    global.getSourceLabelFromUrl = getSourceLabelFromUrl;
    global.fetchDatasetFromUrl = fetchDatasetFromUrl;
    global.buildGoogleSheetCsvUrl = buildGoogleSheetCsvUrl;
})(window);
