(function(global) {
    const enrichment = {
        'comando': {
            displayName: 'Wget (descarga recursiva)',
            summary: 'El comando Wget permite clonar sitios web completos, recolectar recursos estáticos y construir espejos locales para analizarlos sin tocar el servidor en producción.',
            website: 'https://www.gnu.org/software/wget/',
            category: 'Documentation / Evidence Capture',
            osintCategory: 'Documentation / Evidence Capture',
            tags: ['wget', 'mirroring', 'linux'],
            manual: [
                'Instala Wget desde tu gestor de paquetes (ej. sudo apt install wget) o verifica que ya esté disponible en tu distribución.',
                'Lanza una descarga recursiva con wget -r -np -k https://objetivo.tld para copiar páginas, recursos y enlaces internos.',
                'Analiza los archivos HTML y multimedia descargados buscando directorios ocultos, metadatos y patrones sensibles.'
            ],
            sources: [
                { title: 'GNU Wget Manual', url: 'https://www.gnu.org/software/wget/manual/wget.html' },
                { title: 'Wget Command Examples', url: 'https://phoenixnap.com/kb/wget-command-examples' },
                { title: 'HackTricks - Useful Linux Commands', url: 'https://book.hacktricks.xyz/generic-methodologies-and-resources/basic-forensic-methodology/useful-linux-commands#wget' }
            ],
            quickTips: 'Combínalo con grep o ripgrep para localizar cadenas sensibles en los archivos descargados.',
            aliases: ['wget', 'Comando']
        },
        'virtual machine kali linux': {
            displayName: 'Máquina Virtual con Kali Linux',
            summary: 'Una VM de Kali Linux contiene un arsenal de herramientas de pentesting listas para usar en entornos aislados o portables.',
            website: 'https://www.kali.org/get-kali/#kali-virtual-machines',
            category: 'Training',
            osintCategory: 'Training',
            tags: ['kali', 'virtualbox', 'vmware'],
            manual: [
                'Descarga la imagen oficial en formato OVA o instala Kali desde la ISO en tu hipervisor favorito.',
                'Importa el appliance en VirtualBox/VMware y configura red en modo puente o NAT según el laboratorio.',
                'Actualiza el sistema (sudo apt update && sudo apt upgrade) e instala los metapaquetes o herramientas adicionales que necesites.'
            ],
            sources: [
                { title: 'Guía de VMs Kali', url: 'https://www.kali.org/docs/virtualization/importing-ova-virtualbox/' },
                { title: 'Descargas oficiales', url: 'https://www.offensive-security.com/kali-linux-vm-vmware-virtualbox-image-download/' },
                { title: 'Tutorial Kali Linux', url: 'https://www.tutorialspoint.com/kali_linux/index.htm' }
            ],
            quickTips: 'Usa snapshots antes de cada práctica para volver al estado limpio si rompes algo.',
            aliases: ['kali vm', 'virtual machine kali linux']
        },
        'robots.txt': {
            displayName: 'robots.txt',
            summary: 'El archivo robots.txt revela rutas indexables o excluidas que pueden contener paneles administrativos, directorios sensibles o staging.',
            website: 'https://www.robotstxt.org/robotstxt.html',
            category: 'Domain Name',
            osintCategory: 'Domain Name',
            tags: ['recon', 'domain', 'enum'],
            manual: [
                'Accede a https://objetivo.tld/robots.txt y descarga el archivo completo.',
                'Revisa reglas Disallow/Allow para identificar carpetas internas, endpoints de API o parámetros interesantes.',
                'Lanza solicitudes puntuales sobre cada ruta descubierta y documenta hallazgos relevantes.'
            ],
            sources: [
                { title: 'Google - Introducción a robots.txt', url: 'https://developers.google.com/search/docs/crawling-indexing/robots/intro' },
                { title: 'Guía de Moz', url: 'https://moz.com/learn/seo/robotstxt' },
                { title: 'robotstxt.org', url: 'https://www.robotstxt.org/' }
            ],
            quickTips: 'Combina las rutas halladas con la Wayback Machine para ver versiones antiguas de esos directorios.',
            aliases: ['robots', 'archivo robots', 'robots txt']
        },
        'have i been pwned': {
            displayName: 'Have I Been Pwned',
            summary: 'HIBP centraliza colecciones de credenciales expuestas para verificar correos, dominios y contraseñas filtradas.',
            website: 'https://haveibeenpwned.com/',
            category: 'Email Search',
            osintCategory: 'Email Address',
            tags: ['breach', 'emails', 'passwords'],
            manual: [
                'Consulta direcciones individuales en la búsqueda principal para validar si aparecieron en brechas conocidas.',
                'Verifica un dominio corporativo registrándote con correo del mismo dominio para recibir alertas automáticas.',
                'Usa la API v3 para automatizar búsquedas, respetando los límites y políticas de uso responsable.'
            ],
            sources: [
                { title: 'Portal oficial', url: 'https://haveibeenpwned.com/' },
                { title: 'Documentación API', url: 'https://haveibeenpwned.com/API/v3' },
                { title: 'Blog de Troy Hunt', url: 'https://www.troyhunt.com/' }
            ],
            quickTips: 'Cruza los resultados con DeHashed o IntelX para ampliar contexto del incidente.',
            aliases: ['https://haveibeenpwned.com/', 'hibp', 'haveibeenpwned']
        },
        'whois ip lookup – free online whois tool - pentest-tools.com': {
            displayName: 'WHOIS IP Lookup (Pentest-Tools)',
            summary: 'La utilidad WHOIS de Pentest-Tools revela datos de registro, ASN y rangos asociados a una IP específica.',
            website: 'https://pentest-tools.com/information-gathering/whois-lookup',
            category: 'Domain Name',
            osintCategory: 'Domain Name',
            tags: ['whois', 'network', 'asn'],
            manual: [
                'Ingresa el dominio o IP objetivo y lanza la consulta WHOIS desde la interfaz web.',
                'Analiza la información de registrante, correo de contacto, fechas de expiración y servidores de nombre.',
                'Exporta el informe en PDF/HTML o continúa con otras herramientas enlazadas de la misma suite.'
            ],
            sources: [
                { title: 'Whois Lookup Tool', url: 'https://pentest-tools.com/information-gathering/whois-lookup' },
                { title: 'Guía de Pentest-Tools', url: 'https://resources.pentest-tools.com/en/articles/how-to-use-whois-lookup' },
                { title: 'ICANN WHOIS', url: 'https://www.icann.org/resources/pages/whois-2018-05-17-en' }
            ],
            quickTips: 'Verifica el bloque IP en ARIN/RIPE para ubicar rangos hermanos o contactos técnicos adicionales.',
            aliases: ['whois ip lookup', 'pentest tools whois']
        },
        'look ip reverse': {
            displayName: 'Reverse IP Lookup',
            summary: 'El reverse IP lookup permite identificar dominios hospedados en la misma dirección, útil para pivotar a activos secundarios.',
            website: 'https://viewdns.info/reverseip/',
            category: 'Domain Name',
            osintCategory: 'Domain Name',
            tags: ['reverse ip', 'hosting', 'dns'],
            manual: [
                'Introduce la IP en servicios como ViewDNS o SecurityTrails para obtener la lista de hosts residentes.',
                'Filtra dominios aparcados o sin relevancia y prioriza los que comparten branding o nombres internos.',
                'Investiga cada dominio descubierto para ampliar la superficie de ataque o entender la topología de hosting.'
            ],
            sources: [
                { title: 'ViewDNS Reverse IP', url: 'https://viewdns.info/reverseip/' },
                { title: 'SecurityTrails Reverse IP Guide', url: 'https://securitytrails.com/blog/reverse-ip-lookup' },
                { title: 'WhoisXML Reverse IP API', url: 'https://www.whoisxmlapi.com/reverse-ip-lookup.php' }
            ],
            quickTips: 'Cruza los dominios con crt.sh o certificados TLS para confirmar relaciones reales.',
            aliases: ['reverse ip', 'look ip reverse']
        },
        'wayback machine': {
            displayName: 'Wayback Machine',
            summary: 'El archivo histórico de Internet Archive permite navegar capturas pasadas de sitios web para descubrir endpoints retirados.',
            website: 'https://web.archive.org/',
            category: 'Images / Videos / Docs',
            osintCategory: 'Geolocation Tools / Maps',
            tags: ['archive', 'timeline', 'web history'],
            manual: [
                'Busca la URL del objetivo en https://web.archive.org y revisa el calendario de snapshots.',
                'Compara versiones antiguas para localizar formularios, rutas o parámetros que hoy ya no existen.',
                'Descarga recursos específicos desde la captura (robots.txt, JS, configuraciones) para analizarlos offline.'
            ],
            sources: [
                { title: 'Wayback Machine', url: 'https://archive.org/web/' },
                { title: 'Centro de ayuda', url: 'https://help.archive.org/hc/en-us/articles/360004651732-Wayback-Machine-General-Information' },
                { title: 'OSINTCurio.us - Wayback Tips', url: 'https://osintcurio.us/2019/02/13/wayback-machine/' }
            ],
            quickTips: 'Utiliza la URL /cdx/search/cdx para exportar la lista de snapshots en formato JSON y automatizar el análisis.',
            aliases: ['web archive', 'waybackmachine']
        },
        'google hacking': {
            displayName: 'Google Hacking / Dorks',
            summary: 'Las búsquedas avanzadas de Google permiten encontrar archivos expuestos, directorios abiertos y páginas de error indexadas.',
            website: 'https://www.exploit-db.com/google-hacking-database',
            category: 'Search Engines',
            osintCategory: 'Search Engines',
            tags: ['dorks', 'advanced search', 'google'],
            manual: [
                'Construye consultas con operadores como site:, filetype:, intitle:, inurl: y comillas exactas.',
                'Reutiliza patrones del Google Hacking Database (GHDB) adaptándolos al dominio objetivo.',
                'Documenta los hallazgos relevantes con capturas y exporta los resultados críticos para triage.'
            ],
            sources: [
                { title: 'Exploit-DB GHDB', url: 'https://www.exploit-db.com/google-hacking-database' },
                { title: 'OffSec Google Hacking', url: 'https://www.offsec.com/metasploit-unleashed/google-hacking/' },
                { title: 'Pentestmonkey Cheatsheet', url: 'https://pentestmonkey.net/cheat-sheet/google-hacking' }
            ],
            quickTips: 'Combina operadores con palabras clave internas o códigos de proyecto para descubrir portales privados.',
            aliases: ['google dorks', 'google hacking']
        },
        'filtraciones de datos': {
            displayName: 'Buscadores de filtraciones de datos',
            summary: 'Motores como DeHashed o IntelX rastrean colecciones de credenciales, pegaderos y dumps filtrados.',
            website: 'https://dehashed.com/',
            category: 'Public Records',
            osintCategory: 'Public Records',
            tags: ['breach data', 'credentials', 'intelx'],
            manual: [
                'Abre sesión en tu motor preferido (DeHashed, Leak-Lookup, IntelX) usando credenciales legítimas.',
                'Lanza búsquedas por correo, dominio, usuario o hash y exporta los registros relevantes.',
                'Cruza los resultados con otras bases para validar la veracidad y la fecha del incidente.'
            ],
            sources: [
                { title: 'DeHashed', url: 'https://dehashed.com/' },
                { title: 'IntelX', url: 'https://intelx.io/' },
                { title: 'Leak-Lookup', url: 'https://leak-lookup.com/' }
            ],
            quickTips: 'Mantén el cumplimiento legal y evita descargar información sensible sin autorización explícita.',
            aliases: ['data leaks', 'filtraciones de datos']
        },
        'enumeracion de subdominios': {
            displayName: 'Enumeración de subdominios',
            summary: 'La enumeración descubre hosts secundarios y ambientes ocultos mediante diccionarios, certificados y fuentes OSINT.',
            website: 'https://github.com/OWASP/Amass',
            category: 'Domain Name',
            osintCategory: 'Domain Name',
            tags: ['subdomains', 'amass', 'sublist3r'],
            manual: [
                'Ejecuta herramientas como Amass, Sublist3r o assetfinder combinando fuentes pasivas y activas.',
                'Consulta certificados públicos (crt.sh) y registros DNS históricos para ampliar la lista.',
                'Valida cada subdominio con resoluciones y escaneos ligeros para priorizar objetivos expuestos.'
            ],
            sources: [
                { title: 'OWASP Amass', url: 'https://github.com/OWASP/Amass' },
                { title: 'Sublist3r Docs', url: 'https://sublist3r.readthedocs.io/en/latest/' },
                { title: 'crt.sh', url: 'https://crt.sh/' }
            ],
            quickTips: 'Automatiza la correlación con servicios de hosting para detectar ambientes de prueba o staging.',
            aliases: ['enumeracion de subdominios', 'subdomain enumeration']
        },
        'metadatos foca': {
            displayName: 'FOCA (Metadatos)',
            summary: 'FOCA extrae metadatos de documentos públicos para revelar usuarios internos, rutas y versiones de software.',
            website: 'https://www.incibe.es/aplicaciones/foca',
            category: 'Metadata',
            osintCategory: 'Metadata',
            tags: ['metadata', 'documents', 'windows'],
            manual: [
                'Crea un proyecto en FOCA y define los dominios a monitorizar.',
                'Descarga documentos públicos (PDF, DOCX, PPTX) desde buscadores o directamente con FOCA.',
                'Analiza los metadatos para listar usuarios, impresoras, rutas UNC y versiones de software expuesto.'
            ],
            sources: [
                { title: 'Descarga FOCA', url: 'https://www.incibe.es/aplicaciones/foca' },
                { title: 'OWASP FOCA', url: 'https://wiki.owasp.org/index.php/FOCA' },
                { title: 'Tutorial Hackplayers', url: 'https://www.hackplayers.com/2015/06/foca-fingerprinting-organizations-with.html' }
            ],
            quickTips: 'Exporta los resultados a CSV para cruzarlos con directorios activos o listas de personal.',
            aliases: ['foca', 'metadatos foca']
        },
        'shodan': {
            displayName: 'Shodan',
            summary: 'Shodan indexa dispositivos conectados exponiendo banners de servicios, puertos y vulnerabilidades conocidas.',
            website: 'https://www.shodan.io/',
            category: 'Exploits & Advisories',
            osintCategory: 'Exploits & Advisories',
            tags: ['iot', 'fingerprinting', 'network'],
            manual: [
                'Crea filtros con productos, puertos, organización o país para delimitar el espacio de búsqueda.',
                'Abre cada resultado para revisar banners completos, capturas y CVEs sugeridos.',
                'Guarda consultas como dashboards y utiliza la API para integrarlo en tus playbooks.'
            ],
            sources: [
                { title: 'Shodan', url: 'https://www.shodan.io/' },
                { title: 'Shodan Query Fundamentals', url: 'https://help.shodan.io/the-basics/search-query-fundamentals' },
                { title: 'Shodan Academy', url: 'https://academy.shodan.io/' }
            ],
            quickTips: 'Combina filtros por producto y certificado SSL para localizar activos propios expuestos accidentalmente.',
            aliases: []
        },
        'hunter y emailrep': {
            displayName: 'Hunter + EmailRep',
            summary: 'Hunter.io encuentra patrones de correo corporativo y EmailRep puntúa la reputación y riesgo de direcciones.',
            website: 'https://hunter.io/',
            category: 'Email Address',
            osintCategory: 'Email Address',
            tags: ['emails', 'verification', 'reputation'],
            manual: [
                'En Hunter, ingresa el dominio para obtener formatos de correo y contactos públicos.',
                'Valida direcciones individuales con EmailVerifer o la API de Hunter.',
                'Consulta EmailRep para clasificar riesgo, reportes de abuso y presencia en listas negras.'
            ],
            sources: [
                { title: 'Hunter.io', url: 'https://hunter.io/' },
                { title: 'EmailRep', url: 'https://emailrep.io/' },
                { title: 'Guía verificación de emails', url: 'https://hunter.io/blog/email-verification-guide/' }
            ],
            quickTips: 'Usa los resultados para nutrir diagramas de relaciones o priorizar cuentas para ingeniería social controlada.',
            aliases: ['hunter', 'emailrep', 'hunter y emailrep']
        },
        'truecaller': {
            displayName: 'Truecaller',
            summary: 'Truecaller identifica números telefónicos y etiqueta spam o empresas asociadas mediante su base colaborativa.',
            website: 'https://www.truecaller.com/',
            category: 'Telephone Numbers',
            osintCategory: 'Telephone Numbers',
            tags: ['phone', 'callerid', 'mobile'],
            manual: [
                'Registra tu cuenta y busca el número sospechoso para obtener nombre, ubicación aproximada y etiquetas.',
                'Analiza el historial de reportes comunitarios y marcas de spam.',
                'Complementa la búsqueda exportando el contacto o asociándolo con redes sociales vinculadas.'
            ],
            sources: [
                { title: 'Truecaller', url: 'https://www.truecaller.com/' },
                { title: 'Centro de soporte', url: 'https://support.truecaller.com/hc/en-us' },
                { title: 'Blog Truecaller', url: 'https://blog.truecaller.com/' }
            ],
            quickTips: 'Consulta los flags de spam para anticipar fraudes telefónicos dirigidos.',
            aliases: []
        },
        'webmii': {
            displayName: 'Webmii',
            summary: 'Webmii agrega menciones públicas de personas en la web abierta para construir una tarjeta de identidad digital.',
            website: 'https://webmii.com/',
            category: 'People Search Engines',
            osintCategory: 'People Search Engines',
            tags: ['people', 'profiles', 'web'],
            manual: [
                'Introduce el nombre completo o alias y restringe por país si es necesario.',
                'Explora los resultados por secciones (social, web, imágenes) y guarda coincidencias relevantes.',
                'Utiliza los enlaces detectados para ampliar tu investigación en redes o registros públicos.'
            ],
            sources: [
                { title: 'Webmii', url: 'https://webmii.com/' },
                { title: 'OSINTCombine - Webmii', url: 'https://www.osintcombine.com/post/webmii-overview' },
                { title: 'MakeUseOf - Buscar personas', url: 'https://www.makeuseof.com/tag/5-sites-search-people-online/' }
            ],
            quickTips: 'Cruza nombres similares con filtros geográficos para reducir homónimos.',
            aliases: []
        },
        'instantusername, namechk, whatsmyname.app': {
            displayName: 'Instantusername / Namechk / WhatsMyName',
            summary: 'Comparadores de nombres de usuario que verifican su disponibilidad o existencia en cientos de servicios en línea.',
            website: 'https://instantusername.com/',
            category: 'Username',
            osintCategory: 'Username',
            tags: ['usernames', 'social', 'enumeration'],
            manual: [
                'Introduce el alias sospechoso y lanza la búsqueda masiva en cualquiera de las plataformas.',
                'Exporta la lista de coincidencias confirmadas para cada servicio.',
                'Visita manualmente los perfiles hallados para validar si pertenecen al sujeto investigado.'
            ],
            sources: [
                { title: 'Instantusername', url: 'https://instantusername.com/' },
                { title: 'Namechk', url: 'https://namechk.com/' },
                { title: 'WhatsMyName', url: 'https://whatsmyname.app/' }
            ],
            quickTips: 'WhatsMyName permite automatizar la consulta vía JSON y es ideal para integrarlo a scripts propios.',
            aliases: ['instant username', 'namechk', 'whatsmyname']
        },
        'extensión del navegador "search by image"': {
            displayName: 'Extensión “Search By Image”',
            summary: 'Extensión que ejecuta búsqueda inversa de imágenes en varios motores simultáneamente desde el navegador.',
            website: 'https://addons.mozilla.org/en-US/firefox/addon/search_by_image/',
            category: 'Images / Videos / Docs',
            osintCategory: 'Images / Videos / Docs',
            tags: ['reverse image', 'browser extension'],
            manual: [
                'Instala la extensión en Chrome o Firefox desde la tienda oficial.',
                'Haz clic derecho sobre cualquier imagen y elige el motor o conjunto de motores a consultar.',
                'Compara resultados entre buscadores (Google, Yandex, TinEye) para identificar coincidencias o versiones antiguas.'
            ],
            sources: [
                { title: 'Extensión Firefox', url: 'https://addons.mozilla.org/en-US/firefox/addon/search_by_image/' },
                { title: 'Repositorio GitHub', url: 'https://github.com/dessant/search-by-image' },
                { title: 'Artículo OSINT curious', url: 'https://osintcurio.us/2019/04/10/visual-osint-with-search-by-image/' }
            ],
            quickTips: 'Configura atajos personalizados para lanzar tu motor favorito con un solo clic.',
            aliases: ['search by image extension']
        },
        'sleepingtime.org': {
            displayName: 'Sleepingtime',
            summary: 'Sleepingtime estima las horas de descanso de un usuario de Twitter a partir de sus horarios de publicación.',
            website: 'https://sleepingtime.org/',
            category: 'Social Networks',
            osintCategory: 'Social Networks',
            tags: ['twitter', 'timeline', 'behaviour'],
            manual: [
                'Introduce el @usuario de Twitter y ejecuta la búsqueda.',
                'Analiza la franja horaria que la herramienta deduce como periodo de sueño.',
                'Correlaciona con otras métricas de actividad para perfilar la rutina diaria.'
            ],
            sources: [
                { title: 'Sleepingtime', url: 'https://sleepingtime.org/' },
                { title: 'Labnol - Sleeping Time', url: 'https://www.labnol.org/internet/twitter-sleeping-time/18886/' },
                { title: 'MakeUseOf - Sleepingtime', url: 'https://www.makeuseof.com/tag/find-twitter-users-sleeping-habits/' }
            ],
            quickTips: 'Úsalo junto con SocialBearing para mapear periodos de alta productividad.',
            aliases: ['sleeping time', 'sleepingtime.org']
        },
        'socialbearing.com': {
            displayName: 'Socialbearing',
            summary: 'Socialbearing analiza actividad pública en Twitter para medir engagement, hashtags y localización aproximada.',
            website: 'https://socialbearing.com/',
            category: 'Social Networks',
            osintCategory: 'Social Networks',
            tags: ['twitter', 'analytics', 'hashtags'],
            manual: [
                'Busca un usuario, hashtag o término y limita el periodo temporal de interés.',
                'Interpreta las métricas de retuits, sentimiento y distribución geográfica.',
                'Exporta la tabla de tweets para continuar el análisis en tu stack de datos.'
            ],
            sources: [
                { title: 'Socialbearing', url: 'https://socialbearing.com/' },
                { title: 'Guía Socialbearing', url: 'https://socialbearing.com/?page=about' },
                { title: 'TryoLabs - Twitter Analytics', url: 'https://blog.tryolabs.com/blog/2020/03/17/twitter-analytics-for-osint/' }
            ],
            quickTips: 'Filtra por geolocalización para rastrear eventos en tiempo real.',
            aliases: ['social bearing', 'socialbearing.com']
        },
        'chatwatch': {
            displayName: 'Chatwatch',
            summary: 'Chatwatch monitoriza patrones de conexión de WhatsApp Web para inferir disponibilidad y hábitos de uso.',
            website: 'https://getchatwatch.com/',
            category: 'Instant Messaging',
            osintCategory: 'Instant Messaging',
            tags: ['whatsapp', 'presence', 'monitoring'],
            manual: [
                'Regístrate y añade los números de WhatsApp que deseas vigilar.',
                'Permite que la aplicación recopile los horarios de conexión/desconexión.',
                'Consulta los reportes visuales para identificar coincidencias entre contactos o ventanas de actividad.'
            ],
            sources: [
                { title: 'Chatwatch', url: 'https://getchatwatch.com/' },
                { title: 'Artículo AndroidPit', url: 'https://www.androidpit.com/whatsapp-chatwatch-app' },
                { title: 'Techworm - Chatwatch', url: 'https://www.techworm.net/2018/04/chatwatch-app-track-whatsapp.html' }
            ],
            quickTips: 'Respeta la legislación local: el monitoreo de terceros puede ser sensible en varios países.',
            aliases: []
        },
        'truthnest': {
            displayName: 'TruthNest',
            summary: 'TruthNest ofrece visualizaciones avanzadas de cuentas de Twitter: gráficos de actividad, idiomas, redes y bots.',
            website: 'https://www.truthnest.com/',
            category: 'Social Networks',
            osintCategory: 'Social Networks',
            tags: ['twitter', 'graphs', 'analysis'],
            manual: [
                'Conecta tu cuenta de Twitter para acceder a las funcionalidades completas.',
                'Analiza al perfil objetivo y revisa pestañas de actividad, redes, contenido y riesgos.',
                'Exporta gráficos o informes para integrarlos en tus reportes OSINT.'
            ],
            sources: [
                { title: 'TruthNest', url: 'https://www.truthnest.com/' },
                { title: 'OSINTCombine - TruthNest', url: 'https://www.osintcombine.com/post/truthnest-overview' },
                { title: 'Start.me TruthNest', url: 'https://start.me/p/JP7QnO/truthnest' }
            ],
            quickTips: 'La pestaña “Network” ayuda a visualizar relaciones con otras cuentas investigadas.',
            aliases: []
        },
        'whopostedwhat.com, intelx.io': {
            displayName: 'Whopostedwhat + IntelX',
            summary: 'Whopostedwhat filtra publicaciones antiguas en Facebook y IntelX indexa instantáneas para búsquedas históricas.',
            website: 'https://whopostedwhat.com/',
            category: 'Social Networks',
            osintCategory: 'Social Networks',
            tags: ['facebook', 'archives', 'historical'],
            manual: [
                'En Whopostedwhat define el ID o nombre de usuario de Facebook y selecciona el rango de fechas.',
                'Evalúa los posts encontrados y obtén los enlaces directos para archivarlos.',
                'Usa IntelX para buscar palabras clave dentro de capturas antiguas de perfiles o grupos cerrados.'
            ],
            sources: [
                { title: 'Whopostedwhat', url: 'https://whopostedwhat.com/' },
                { title: 'IntelX', url: 'https://intelx.io/' },
                { title: 'Bellingcat - Facebook Advanced', url: 'https://www.bellingcat.com/resources/how-tos/2019/05/24/finding-facebook-posts-from-a-specific-location/' }
            ],
            quickTips: 'Mantén sesiones autenticadas para acceder a más resultados sin interrupciones.',
            aliases: ['whopostedwhat', 'intelx']
        },
        'maltego': {
            displayName: 'Maltego',
            summary: 'Maltego es una plataforma de análisis de enlaces que permite pivotar entre personas, dominios, IPs y documentos.',
            website: 'https://www.maltego.com/',
            category: 'Documentation / Evidence Capture',
            osintCategory: 'Documentation / Evidence Capture',
            tags: ['link analysis', 'graphs', 'transforms'],
            manual: [
                'Instala Maltego Community o Enterprise y autentícate con tu cuenta.',
                'Crea un nuevo gráfico, arrastra entidades base (persona, dominio, IP) y ejecuta transforms.',
                'Personaliza los transforms con tus APIs (Shodan, HaveIBeenPwned, etc.) y exporta el grafo en PDF/PNG.'
            ],
            sources: [
                { title: 'Maltego', url: 'https://www.maltego.com/' },
                { title: 'Docs oficiales', url: 'https://docs.maltego.com/' },
                { title: 'Tutorial Maltego CE', url: 'https://www.maltego.com/transform-hub/quick-start/' }
            ],
            quickTips: 'Agrupa entidades similares para mantener la legibilidad del grafo y documenta cada pivot.'
        }
    };

    global.TOOL_ENRICHMENT = enrichment;
})(window);
