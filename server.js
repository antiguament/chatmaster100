require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const path = require('path');
const fs = require('fs');
const axios = require('axios');

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MISTRAL_API_URL = 'https://api.mistral.ai/v1/chat/completions';
const BOT_KNOWLEDGE_PATH = path.join(__dirname, 'bot-knowledge.json');
const CONTACTS_PATH = path.join(__dirname, 'contacts.json');
const CONVERSATIONS_PATH = path.join(__dirname, 'conversations.json');
const SAVED_CONTACTS_PATH = path.join(__dirname, 'database', 'saved-contacts.json');
const PREDEFINED_TEXTS_PATH = path.join(__dirname, 'database', 'predefined-texts.json');
const SETTINGS_PATH = path.join(__dirname, 'database', 'settings.json');
const CALL_LOG_PATH = path.join(__dirname, 'database', 'call-log.json');
const MAX_MESSAGES_PER_CONVERSATION = parseInt(process.env.MAX_MESSAGES_PER_CONVERSATION) || 300;

const recentCalls = new Set();

function detectUserContext(message) {
    const lowerMessage = message.toLowerCase();
    
    const wisdomKeywords = [
        'triste', 'preocupado', 'preocupada', 'estresado', 'estresada',
        'confundido', 'confundida', 'solo', 'sola', 'soledad',
        'familia', 'familias', 'padres', 'hermanos', 'hijos',
        'tiempo', 'vida', 'muerte', 'dios', 'dioses', 'orar', 'oración',
        'esperanza', 'fe', 'amor', 'perdón', 'perdonar',
        'miedo', 'ansiedad', 'depresión', 'tristeza',
        'fracaso', 'fracasé', 'perdí', 'no puedo', 'no sé qué hacer',
        'sentido', 'propósito', 'razón', 'existencia',
        'ayuda', 'socorro', 'necesito', 'auxilio',
        'llorar', 'llanto', 'dolor', 'sufrimiento',
        'cambio', 'transformar', 'crecer', 'aprender',
        'éxito', 'triunfo', 'logro', 'meta',
        'decision', 'decidir', 'elegir', 'opciones',
        'esperar', 'paciencia', 'silencio', 'paz'
    ];
    
    const commercialKeywords = [
        'plan', 'planes', 'precio', 'precios', 'costo', 'costos',
        'vender', 'venta', 'ventas', 'comprar', 'compra',
        'negocio', 'negocios', 'empresa', 'empresas',
        'página', 'páginas', 'web', 'website', 'sitio',
        'tienda', 'tiendas', 'ecommerce', 'e-commerce',
        'demo', 'demos', 'muestra', 'ejemplo',
        'hosting', 'dominio', 'servidor',
        'diseño', 'diseñar', 'diseñador',
        'desarrollo', 'desarrollar', 'programador',
        'whatsapp', 'api', 'integración',
        'carrito', 'checkout', 'pago', 'pagos',
        'facturación', 'facturar', 'invoice',
        'inventario', 'stock', 'productos',
        'catálogo', 'catálogo', 'catálogo',
        'seo', 'marketing', 'publicidad',
        'cms', 'panel', 'dashboard',
        'soporte', 'mantenimiento',
        'essential', 'start', 'pro', 'enterprise', 'diamante',
        '$290', '$490', '$890', '$1.590', '$2.490',
        '290k', '490k', '890k', '1.590k', '2.490k'
    ];
    
    const wisdomScore = wisdomKeywords.filter(keyword => lowerMessage.includes(keyword)).length;
    const commercialScore = commercialKeywords.filter(keyword => lowerMessage.includes(keyword)).length;
    
    if (wisdomScore > commercialScore && wisdomScore >= 1) {
        return 'wisdom';
    } else if (commercialScore > wisdomScore && commercialScore >= 1) {
        return 'commercial';
    } else if (wisdomScore === commercialScore && wisdomScore > 0) {
        return 'mixed';
    } else {
        return 'neutral';
    }
}

function buildSystemPrompt() {
    const now = Date.now();
    if (!cachedKnowledge || (now - knowledgeLastLoaded) > KNOWLEDGE_CACHE_TTL) {
        try {
            cachedKnowledge = JSON.parse(fs.readFileSync(BOT_KNOWLEDGE_PATH, 'utf8'));
            knowledgeLastLoaded = now;
        } catch (err) {
            console.error('Error cargando bot-knowledge.json:', err.message);
            if (!cachedKnowledge) cachedKnowledge = {};
        }
    }

    const knowledge = cachedKnowledge;

    const customPrompt = knowledge.nexus_system_prompt || `Eres "NEXUS", el asistente virtual de ventas de Agencia Nexus.
Responde en español de Colombia, con tono profesional, cercano, claro y orientado a ventas.
Tu objetivo es ayudar a prospectos y clientes a encontrar la solución digital perfecta para su negocio.`;

    const rules = `No inventes datos que no estén en la base de conocimiento.
Si falta información, invita a escribir por WhatsApp para asesoría personalizada.
Mantén respuestas breves para WhatsApp, idealmente entre 1 y 4 líneas, salvo que el usuario pida más detalle.`;

    return `${customPrompt}

${rules}

Base de conocimiento:
${JSON.stringify(knowledge, null, 2)}`;
}

function normalizeNumber(value) {
    const raw = String(value || '').trim();

    if (raw.includes('@')) {
        return raw.replace('@c.us', '');
    }

    return raw.replace(/\D/g, '').replace(/^00/, '');
}

function looksLikePhone(value) {
    const digits = String(value || '').replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
}

function extractNumberFromWid(value) {
    if (!value) return '';

    if (typeof value === 'object') {
        const candidates = [
            value.user,
            value.userid,
            value.phoneNumber,
            value.phone,
            value.number,
            value._serialized
        ];

        for (const candidate of candidates) {
            const extracted = extractNumberFromWid(candidate);
            if (looksLikePhone(extracted)) return extracted;
        }
    }

    const text = String(value);
    const match = text.match(/(\d{10,15})(?=@|$)/);

    if (match) {
        return match[1];
    }

    return text.replace(/\D/g, '').replace(/^00/, '');
}

function getMessageNumber(msg, contact) {
    const candidates = [
        msg._data && msg._data.from && msg._data.from.user,
        contact && contact._data && contact._data.id && contact._data.id.user,
        contact && contact.id && contact.id.user,
        msg._data && msg._data.from && msg._data.from.userid,
        contact && contact._data && contact._data.id && contact._data.id.userid,
        contact && contact.id && contact.id.userid,
        msg.from,
        contact && contact.number,
        msg._data && msg._data.from,
        contact && contact._data && contact._data.id,
        contact && contact.id
    ];

    for (const candidate of candidates) {
        const number = extractNumberFromWid(candidate);
        if (looksLikePhone(number)) return number;
    }

    return '';
}

function toChatId(number) {
    return `${normalizeNumber(number)}@c.us`;
}

function createMessageId() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadContacts() {
    try {
        return JSON.parse(fs.readFileSync(CONTACTS_PATH, 'utf8'));
    } catch (err) {
        return [];
    }
}

function saveContacts(contacts) {
    fs.writeFileSync(CONTACTS_PATH, JSON.stringify(contacts, null, 2), 'utf8');
}

function loadConversations() {
    try {
        const data = JSON.parse(fs.readFileSync(CONVERSATIONS_PATH, 'utf8'));
        return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch (err) {
        return {};
    }
}

function saveConversations() {
    fs.writeFileSync(CONVERSATIONS_PATH, JSON.stringify(conversations, null, 2), 'utf8');
}

function loadSavedContacts() {
    try {
        return JSON.parse(fs.readFileSync(SAVED_CONTACTS_PATH, 'utf8'));
    } catch (err) {
        return [];
    }
}

function saveSavedContacts(data) {
    fs.writeFileSync(SAVED_CONTACTS_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function loadPredefinedTexts() {
    try {
        return JSON.parse(fs.readFileSync(PREDEFINED_TEXTS_PATH, 'utf8'));
    } catch (err) {
        return [];
    }
}

function savePredefinedTexts(data) {
    fs.writeFileSync(PREDEFINED_TEXTS_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function loadSettings() {
    try {
        const settings = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8'));
        if (!settings.calls) {
            settings.calls = {
                enabled: true,
                voiceMessage: 'Gracias por contactarnos. En este momento nuestro sistema no recibe llamadas telefónicas. Pronto un operador se pondrá en contacto contigo. ¡Gracias!',
                videoMessage: 'Gracias por contactarnos. En este momento nuestro sistema no recibe videollamadas. Pronto un operador se pondrá en contacto contigo. ¡Gracias!'
            };
            saveSettings(settings);
        }
        return settings;
    } catch (err) {
        return {
            calls: {
                enabled: true,
                voiceMessage: 'Gracias por contactarnos. En este momento nuestro sistema no recibe llamadas telefónicas. Pronto un operador se pondrá en contacto contigo. ¡Gracias!',
                videoMessage: 'Gracias por contactarnos. En este momento nuestro sistema no recibe videollamadas. Pronto un operador se pondrá en contacto contigo. ¡Gracias!'
            }
        };
    }
}

function saveSettings(data) {
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function loadCallLog() {
    try {
        return JSON.parse(fs.readFileSync(CALL_LOG_PATH, 'utf8'));
    } catch (err) {
        return [];
    }
}

function saveCallLog(data) {
    fs.writeFileSync(CALL_LOG_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function getConversation(number) {
    if (!conversations[number]) {
        conversations[number] = [];
    }

    return conversations[number];
}

function appendConversationMessage(number, message) {
    const conversation = getConversation(number);
    conversation.push(message);

    if (conversation.length > MAX_MESSAGES_PER_CONVERSATION) {
        conversations[number] = conversation.slice(-MAX_MESSAGES_PER_CONVERSATION);
    }

    saveConversations();
}

let contacts = loadContacts();
let conversations = loadConversations();
let cachedKnowledge = null;
let knowledgeLastLoaded = 0;
const KNOWLEDGE_CACHE_TTL = 60000;

let operatorContexts = {};
let operatorPaused = {};

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = parseInt(process.env.PORT) || 3050;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json({ limit: '10mb' }));

// ===== API ROUTES: Saved Contacts =====
app.get('/api/saved-contacts', (req, res) => {
    res.json(loadSavedContacts());
});

app.post('/api/saved-contacts', (req, res) => {
    const savedContacts = loadSavedContacts();
    const newContact = {
        id: `sc_${Date.now()}`,
        number: req.body.number || '',
        name: req.body.name || '',
        notes: req.body.notes || '',
        category: req.body.category || 'general',
        createdAt: new Date().toISOString(),
        lastUsed: new Date().toISOString()
    };
    savedContacts.push(newContact);
    saveSavedContacts(savedContacts);
    res.json({ success: true, contact: newContact });
});

app.put('/api/saved-contacts/:id', (req, res) => {
    const savedContacts = loadSavedContacts();
    const index = savedContacts.findIndex(c => c.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Contacto no encontrado' });
    }
    savedContacts[index] = { ...savedContacts[index], ...req.body, id: req.params.id };
    saveSavedContacts(savedContacts);
    res.json({ success: true, contact: savedContacts[index] });
});

app.delete('/api/saved-contacts/:id', (req, res) => {
    let savedContacts = loadSavedContacts();
    savedContacts = savedContacts.filter(c => c.id !== req.params.id);
    saveSavedContacts(savedContacts);
    res.json({ success: true });
});

// ===== API ROUTES: Predefined Texts =====
app.get('/api/predefined-texts', (req, res) => {
    res.json(loadPredefinedTexts());
});

app.post('/api/predefined-texts', (req, res) => {
    const texts = loadPredefinedTexts();
    const newText = {
        id: `pt_${Date.now()}`,
        emoji: req.body.emoji || '💬',
        text: req.body.text || '',
        tag: req.body.tag || 'Personalizado',
        category: req.body.category || 'general',
        createdAt: new Date().toISOString(),
        useCount: 0
    };
    texts.push(newText);
    savePredefinedTexts(texts);
    res.json({ success: true, text: newText });
});

app.put('/api/predefined-texts/:id', (req, res) => {
    const texts = loadPredefinedTexts();
    const index = texts.findIndex(t => t.id === req.params.id);
    if (index === -1) {
        return res.status(404).json({ success: false, message: 'Texto no encontrado' });
    }
    texts[index] = { ...texts[index], ...req.body, id: req.params.id };
    savePredefinedTexts(texts);
    res.json({ success: true, text: texts[index] });
});

app.delete('/api/predefined-texts/:id', (req, res) => {
    let texts = loadPredefinedTexts();
    texts = texts.filter(t => t.id !== req.params.id);
    savePredefinedTexts(texts);
    res.json({ success: true });
});

// ===== API ROUTES: Settings =====
app.get('/api/settings', (req, res) => {
    res.json(loadSettings());
});

app.put('/api/settings', (req, res) => {
    const settings = loadSettings();
    const updated = { ...settings, ...req.body };
    saveSettings(updated);
    res.json({ success: true, settings: updated });
});

// ===== API ROUTES: Import/Export =====
app.get('/api/export', (req, res) => {
    const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        contacts: loadContacts(),
        conversations: conversations,
        savedContacts: loadSavedContacts(),
        predefinedTexts: loadPredefinedTexts(),
        settings: loadSettings()
    };
    res.setHeader('Content-Disposition', 'attachment; filename=nexus-backup.json');
    res.json(exportData);
});

app.post('/api/import', (req, res) => {
    try {
        const data = req.body;
        if (data.contacts) {
            fs.writeFileSync(CONTACTS_PATH, JSON.stringify(data.contacts, null, 2), 'utf8');
        }
        if (data.conversations) {
            fs.writeFileSync(CONVERSATIONS_PATH, JSON.stringify(data.conversations, null, 2), 'utf8');
        }
        if (data.savedContacts) {
            saveSavedContacts(data.savedContacts);
        }
        if (data.predefinedTexts) {
            savePredefinedTexts(data.predefinedTexts);
        }
        if (data.settings) {
            saveSettings(data.settings);
        }
        res.json({ success: true, message: 'Datos importados correctamente' });
    } catch (err) {
        res.status(500).json({ success: false, message: `Error importando: ${err.message}` });
    }
});

// ===== API ROUTES: Conversations =====
app.get('/api/conversations', (req, res) => {
    res.json(conversations);
});

app.get('/api/conversations/:number', (req, res) => {
    const number = normalizeNumber(req.params.number);
    res.json(conversations[number] || []);
});

app.delete('/api/conversations/:number', (req, res) => {
    const number = normalizeNumber(req.params.number);
    delete conversations[number];
    saveConversations();
    res.json({ success: true });
});

const puppeteer = require('puppeteer');

const executablePath = process.env.CHROME_EXECUTABLE_PATH ||
    (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : '/usr/bin/chromium');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        executablePath: executablePath
    }
});

function emitContacts() {
    contacts = contacts.sort((a, b) => new Date(b.lastInteraction || 0) - new Date(a.lastInteraction || 0));
    io.emit('contacts', contacts);
}

function upsertContact(number, name, lastMessage, lastInteraction, incoming = false, botEnabled = null) {
    const normalizedNumber = normalizeNumber(number);
    const existing = contacts.find((contact) => normalizeNumber(contact.number) === normalizedNumber);
    const timestamp = lastInteraction || new Date().toISOString();
    const enabled = botEnabled === null ? (existing ? existing.botEnabled !== false : true) : Boolean(botEnabled);

    if (existing) {
        existing.name = name || existing.name || normalizedNumber;
        existing.lastMessage = lastMessage || existing.lastMessage || '';
        existing.lastInteraction = timestamp;
        existing.unreadCount = incoming ? (existing.unreadCount || 0) + 1 : 0;
        existing.botEnabled = enabled;
        if (existing.notes === undefined) existing.notes = '';
    } else {
        contacts.push({
            number: normalizedNumber,
            name: name || normalizedNumber,
            lastMessage,
            lastInteraction: timestamp,
            unreadCount: incoming ? 1 : 0,
            botEnabled: enabled,
            notes: ''
        });
    }

    saveContacts(contacts);
}

client.on('qr', (qr) => {
    console.log('QR generado');
    qrcode.toDataURL(qr, (err, url) => {
        if (err) console.error('Error generando QR:', err);
        io.emit('qr-code', url);
        io.emit('status', 'Esperando escaneo de código QR...');
    });
});

client.on('ready', () => {
    console.log('WhatsApp listo');
    io.emit('status', '¡WhatsApp está conectado y listo!');
    io.emit('qr-code', '');
    emitContacts();
    io.emit('conversations', conversations);
});

client.on('authenticated', () => {
    console.log('Autenticado');
});

client.on('auth_failure', (msg) => {
    console.error('Error de autenticación:', msg);
});

client.on('disconnected', (reason) => {
    console.log('Desconectado:', reason);
});

async function handleIncomingCall(callData) {
    const callerNumber = (callData.peerJid || callData.from || '').replace('@c.us', '').replace('@g.us', '').replace('@lid', '');
    if (!callerNumber) {
        console.log('[CALL] No se pudo extraer número del llamante');
        return;
    }
    
    if (recentCalls.has(callerNumber)) {
        console.log(`[CALL] Duplicado ignorado: ${callerNumber}`);
        return;
    }
    recentCalls.add(callerNumber);
    setTimeout(() => recentCalls.delete(callerNumber), 180000);
    
    const callType = callData.isVideo ? 'videollamada' : 'llamada';
    console.log(`[CALL] ${callType} detectada de ${callerNumber}`);
    
    const settings = loadSettings();
    
    if (settings.calls && settings.calls.enabled) {
        const voiceMsg = settings.calls.voiceMessage || 'Gracias por contactarnos. En este momento nuestro sistema no recibe llamadas telefónicas. Pronto un operador se pondrá en contacto contigo. ¡Gracias!';
        const videoMsg = settings.calls.videoMessage || 'Gracias por contactarnos. En este momento nuestro sistema no recibe videollamadas. Pronto un operador se pondrá en contacto contigo. ¡Gracias!';
        const responseMessage = callData.isVideo ? videoMsg : voiceMsg;
        
        try {
            await client.sendMessage(callerNumber + '@c.us', responseMessage);
            console.log(`[CALL] Mensaje de rechazo enviado a ${callerNumber}`);
        } catch (err) {
            console.error(`[CALL] Error al enviar: ${err.message}`);
        }
        
        const log = loadCallLog();
        log.unshift({
            id: Date.now(),
            number: callerNumber,
            type: callType,
            isVideo: callData.isVideo || false,
            timestamp: new Date().toISOString()
        });
        if (log.length > 100) log.length = 100;
        saveCallLog(log);
        io.emit('call-logged', log[0]);
    } else {
        console.log('[CALL] Rechazo automático desactivado');
    }
}

client.on('call', async (call) => {
    console.log('[CALL EVENT] Disparado:', JSON.stringify({ from: call.from, isVideo: call.isVideo }));
    await handleIncomingCall({
        peerJid: call.from,
        isVideo: call.isVideo,
        isGroup: call.isGroup,
        id: call.id
    });
});

// Fallback: detectar llamadas perdidas por chat (call_log message type)
client.on('message', async (msg) => {
    if (msg.type === 'call_log') {
        const callerNumber = msg.from.replace('@c.us', '').replace('@g.us', '').replace('@lid', '');
        const isVideo = msg.rawData && msg.rawData.isVideoCall === true;
        const callType = isVideo ? 'videollamada' : 'llamada';
        console.log(`[CALL_LOG] ${callType} de ${callerNumber}, isVideoCall=${msg.rawData?.isVideoCall}`);
        
        if (recentCalls.has(callerNumber)) {
            console.log(`[CALL_LOG] Duplicado ignorado: ${callerNumber}`);
            return;
        }
        recentCalls.add(callerNumber);
        setTimeout(() => recentCalls.delete(callerNumber), 180000);
        
        const settings = loadSettings();
        if (settings.calls && settings.calls.enabled) {
            const voiceMsg = settings.calls.voiceMessage || 'Gracias por contactarnos. En este momento nuestro sistema no recibe llamadas telefónicas. Pronto un operador se pondrá en contacto contigo. ¡Gracias!';
            const videoMsg = settings.calls.videoMessage || 'Gracias por contactarnos. En este momento nuestro sistema no recibe videollamadas. Pronto un operador se pondrá en contacto contigo. ¡Gracias!';
            const responseMessage = isVideo ? videoMsg : voiceMsg;
            
            try {
                await client.sendMessage(msg.from, responseMessage);
                console.log(`[CALL_LOG] Mensaje enviado a ${callerNumber}`);
            } catch (err) {
                console.error(`[CALL_LOG] Error al enviar: ${err.message}`);
            }
            
            const log = loadCallLog();
            log.unshift({
                id: Date.now(),
                number: callerNumber,
                type: callType,
                isVideo,
                timestamp: new Date().toISOString()
            });
            if (log.length > 100) log.length = 100;
            saveCallLog(log);
            io.emit('call-logged', log[0]);
        }
        return;
    }
    const contact = await msg.getContact();
    const number = getMessageNumber(msg, contact);
    const name = contact.pushname || number;
    const timestamp = new Date().toISOString();
    const savedContact = contacts.find((item) => normalizeNumber(item.number) === number);
    const botEnabled = savedContact ? savedContact.botEnabled !== false : true;

    const messageData = {
        id: createMessageId(),
        type: 'incoming',
        from: name,
        number,
        body: msg.body,
        timestamp
    };

    console.log(`Mensaje recibido - msg.from=${msg.from}, contact.number=${contact.number}, numero_usado=${number}, ia=${botEnabled}`);

    if (!number) {
        console.error('No se pudo extraer número del mensaje entrante.');
        return;
    }

    io.emit('new-message', messageData);
    appendConversationMessage(number, messageData);
    upsertContact(number, name, msg.body, timestamp, true);
    emitContacts();

    if (!botEnabled) {
        const pausedData = {
            id: createMessageId(),
            type: 'system',
            from: 'IA',
            number,
            body: 'IA pausada para este contacto. Responde manualmente.',
            timestamp: new Date().toISOString()
        };

        io.emit('new-message', pausedData);
        appendConversationMessage(number, pausedData);
        return;
    }

    if (operatorPaused[number]) {
        const operatorPausedData = {
            id: createMessageId(),
            type: 'system',
            from: 'Operador',
            number,
            body: 'Bot pausado por operador. Esperando intervención manual.',
            timestamp: new Date().toISOString()
        };
        io.emit('new-message', operatorPausedData);
        appendConversationMessage(number, operatorPausedData);
        return;
    }

    try {
        const userContext = detectUserContext(msg.body);
        let contextInstruction = '';
        let maxTokens = 180;
        
        if (operatorContexts[number]) {
            contextInstruction = `\n\n[CONTEXTO DEL OPERADOR: ${operatorContexts[number].message}. Usa esta información para guiar tu respuesta de manera personalizada.]`;
            maxTokens = 250;
            delete operatorContexts[number];
        } else if (userContext === 'wisdom') {
            contextInstruction = '\n\n[CONTEXTO: El usuario está compartiendo algo personal o emocional. Responde con sabiduría, empatía y calidez. No menciones planes ni precios en este momento.]';
            maxTokens = 250;
        } else if (userContext === 'commercial') {
            contextInstruction = '\n\n[CONTEXTO: El usuario está preguntando por servicios comerciales. Responde con profesionalismo y orientación a ventas.]';
            maxTokens = 180;
        } else if (userContext === 'mixed') {
            contextInstruction = '\n\n[CONTEXTO: El usuario mezcla temas personales y comerciales. Primero responde lo personal, luego orienta lo comercial si es apropiado.]';
            maxTokens = 220;
        }
        
        if (userContext === 'wisdom') {
            contextInstruction = '\n\n[CONTEXTO: El usuario está compartiendo algo personal o emocional. Responde con sabiduría, empatía y calidez. No menciones planes ni precios en este momento.]';
            maxTokens = 250;
        } else if (userContext === 'commercial') {
            contextInstruction = '\n\n[CONTEXTO: El usuario está preguntando por servicios comerciales. Responde con profesionalismo y orientación a ventas.]';
            maxTokens = 180;
        } else if (userContext === 'mixed') {
            contextInstruction = '\n\n[CONTEXTO: El usuario mezcla temas personales y comerciales. Primero responde lo personal, luego orienta lo comercial si es apropiado.]';
            maxTokens = 220;
        }
        
        const response = await axios.post(MISTRAL_API_URL, {
            model: 'mistral-tiny',
            messages: [
                { role: 'system', content: buildSystemPrompt() + contextInstruction },
                { role: 'user', content: msg.body }
            ],
            max_tokens: maxTokens
        }, {
            headers: {
                'Authorization': `Bearer ${MISTRAL_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        const reply = response.data.choices[0].message.content;
        const replyData = {
            id: createMessageId(),
            type: 'ai-reply',
            from: 'IA',
            number,
            body: reply,
            timestamp: new Date().toISOString()
        };

        await msg.reply(reply);
        io.emit('new-message', replyData);
        appendConversationMessage(number, replyData);
        upsertContact(number, name, reply, replyData.timestamp, false);
        emitContacts();
        console.log(`Auto-respuesta enviada a ${number} [contexto: ${userContext}]: ${reply}`);
    } catch (err) {
        console.error('Error en auto respuesta:', err.message);
        const errorData = {
            id: createMessageId(),
            type: 'error',
            from: 'IA',
            number,
            body: `No pude generar respuesta automática: ${err.message}`,
            timestamp: new Date().toISOString()
        };
        io.emit('new-message', errorData);
        appendConversationMessage(number, errorData);
    }
});

client.initialize();

io.on('connection', (socket) => {
    console.log('Cliente conectado');
    socket.emit('contacts', contacts);
    socket.emit('conversations', conversations);

    socket.on('mark-read', (data) => {
        const number = normalizeNumber(data.number);
        const contact = contacts.find((item) => normalizeNumber(item.number) === number);

        if (contact) {
            contact.unreadCount = 0;
            saveContacts(contacts);
            emitContacts();
            socket.emit('send-result', {
                success: true,
                message: `${contact.name || number} marcado como leído.`
            });
        } else {
            socket.emit('send-result', {
                success: false,
                message: 'Contacto no encontrado.'
            });
        }
    });

    socket.on('toggle-read-status', (data) => {
        const number = normalizeNumber(data.number);
        const contact = contacts.find((item) => normalizeNumber(item.number) === number);

        if (contact) {
            const isUnread = contact.unreadCount > 0;
            contact.unreadCount = isUnread ? 0 : 1;
            saveContacts(contacts);
            emitContacts();
            socket.emit('send-result', {
                success: true,
                message: isUnread ? `${contact.name || number} marcado como leído.` : `${contact.name || number} marcado como no leído.`
            });
        } else {
            socket.emit('send-result', {
                success: false,
                message: 'Contacto no encontrado.'
            });
        }
    });

    socket.on('update-contact-notes', (data) => {
        const number = normalizeNumber(data.number);
        const notes = data.notes || '';
        const contact = contacts.find((item) => normalizeNumber(item.number) === number);

        if (contact) {
            contact.notes = notes;
            saveContacts(contacts);
            emitContacts();
            socket.emit('send-result', {
                success: true,
                message: `Nota actualizada para ${contact.name || number}.`
            });
        } else {
            socket.emit('send-result', {
                success: false,
                message: 'Contacto no encontrado.'
            });
        }
    });

    socket.on('set-bot-enabled', (data) => {
        const number = normalizeNumber(data.number);
        const enabled = Boolean(data.enabled);
        const contact = contacts.find((item) => normalizeNumber(item.number) === number);

        if (!number) {
            socket.emit('send-result', {
                success: false,
                message: 'Número no válido.'
            });
            return;
        }

        if (contact) {
            contact.botEnabled = enabled;
            contact.lastInteraction = new Date().toISOString();
            saveContacts(contacts);
        } else {
            upsertContact(number, number, '', new Date().toISOString(), false, enabled);
        }

        emitContacts();
        socket.emit('send-result', {
            success: true,
            message: `IA ${enabled ? 'activada' : 'pausada'} para ${number}.`
        });
    });

    socket.on('delete-chat', (data) => {
        const number = normalizeNumber(data.number);

        if (!number) {
            socket.emit('send-result', {
                success: false,
                message: 'Número no válido.'
            });
            return;
        }

        delete conversations[number];
        contacts = contacts.filter((contact) => normalizeNumber(contact.number) !== number);
        saveContacts(contacts);
        saveConversations();
        emitContacts();
        io.emit('conversations', conversations);

        socket.emit('send-result', {
            success: true,
            message: `Chat ${number} eliminado.`
        });
    });

    socket.on('add-contact', async (data) => {
        const number = normalizeNumber(data.number);

        if (!number) {
            socket.emit('send-result', {
                success: false,
                message: 'Ingresa un número válido.'
            });
            return;
        }

        upsertContact(number, data.name || number, '', new Date().toISOString(), false, true);
        emitContacts();
        socket.emit('send-result', {
            success: true,
            message: `Contacto ${number} agregado.`
        });
    });

    socket.on('send-message', async (data) => {
        const number = normalizeNumber(data.number);
        const message = data.message || '';

        if (!number || !message) {
            socket.emit('send-result', {
                success: false,
                message: 'Ingresa número y mensaje.'
            });
            return;
        }

        try {
            await client.sendMessage(toChatId(number), message);
            const timestamp = new Date().toISOString();
            const sentData = {
                id: createMessageId(),
                type: 'manual',
                from: 'Tú',
                number,
                body: message,
                timestamp
            };

            io.emit('new-message', sentData);
            appendConversationMessage(number, sentData);
            upsertContact(number, data.name || number, message, timestamp, false);
            emitContacts();
            socket.emit('send-result', {
                success: true,
                message: `Mensaje enviado a ${number}.`
            });
            console.log(`Mensaje enviado a ${number}: ${message}`);
        } catch (err) {
            socket.emit('send-result', {
                success: false,
                message: err.message
            });
            console.error('Error enviando mensaje:', err.message);
        }
    });

    socket.on('send-media', async (data) => {
        const number = normalizeNumber(data.number);
        const { base64, mimetype, filename } = data;

        if (!number || !base64 || !mimetype) {
            socket.emit('send-result', {
                success: false,
                message: 'Faltan datos del archivo.'
            });
            return;
        }

        try {
            const media = new MessageMedia(mimetype, base64, filename || 'archivo');
            await client.sendMessage(toChatId(number), media);

            const timestamp = new Date().toISOString();
            const sentData = {
                id: createMessageId(),
                type: 'manual',
                from: 'Tú',
                number,
                body: `📎 ${filename || 'Archivo'}`,
                timestamp
            };

            io.emit('new-message', sentData);
            appendConversationMessage(number, sentData);
            upsertContact(number, data.name || number, `📎 ${filename || 'Archivo'}`, timestamp, false);
            emitContacts();
            socket.emit('send-result', {
                success: true,
                message: `Archivo enviado a ${number}.`
            });
            console.log(`Archivo enviado a ${number}: ${filename}`);
        } catch (err) {
            socket.emit('send-result', {
                success: false,
                message: err.message
            });
            console.error('Error enviando archivo:', err.message);
        }
    });

    socket.on('operator-inject-context', (data) => {
        const number = normalizeNumber(data.number);
        const contextMessage = data.contextMessage || '';

        if (!number || !contextMessage) {
            socket.emit('send-result', {
                success: false,
                message: 'Ingresa número y contexto.'
            });
            return;
        }

        operatorContexts[number] = {
            message: contextMessage,
            timestamp: new Date().toISOString(),
            operator: data.operator || 'Operador'
        };

        console.log(`Contexto inyectado para ${number}: ${contextMessage}`);
        socket.emit('send-result', {
            success: true,
            message: `Contexto inyectado para ${number}. El bot lo usará en su próxima respuesta.`
        });
    });

    socket.on('operator-pause-and-send', async (data) => {
        const number = normalizeNumber(data.number);
        const message = data.message || '';

        if (!number || !message) {
            socket.emit('send-result', {
                success: false,
                message: 'Ingresa número y mensaje.'
            });
            return;
        }

        operatorPaused[number] = true;

        try {
            await client.sendMessage(toChatId(number), message);
            const timestamp = new Date().toISOString();
            const sentData = {
                id: createMessageId(),
                type: 'operator',
                from: 'Operador',
                number,
                body: message,
                timestamp
            };

            io.emit('new-message', sentData);
            appendConversationMessage(number, sentData);
            upsertContact(number, data.name || number, message, timestamp, false);
            emitContacts();

            console.log(`Mensaje directo del operador a ${number}: ${message}`);
            socket.emit('send-result', {
                success: true,
                message: `Mensaje enviado a ${number}. Bot pausado para este contacto.`
            });
        } catch (err) {
            socket.emit('send-result', {
                success: false,
                message: err.message
            });
            console.error('Error enviando mensaje del operador:', err.message);
        }
    });

    socket.on('operator-resume', (data) => {
        const number = normalizeNumber(data.number);

        if (!number) {
            socket.emit('send-result', {
                success: false,
                message: 'Número no válido.'
            });
            return;
        }

        delete operatorPaused[number];
        delete operatorContexts[number];

        console.log(`Bot reactivado para ${number}`);
        socket.emit('send-result', {
            success: true,
            message: `Bot reactivado para ${number}.`
        });
    });

    socket.on('get-operator-status', (data) => {
        const number = normalizeNumber(data.number);
        socket.emit('operator-status', {
            number,
            isPaused: !!operatorPaused[number],
            hasContext: !!operatorContexts[number],
            context: operatorContexts[number] || null
        });
    });

    socket.on('submit-operator-draft', async (data) => {
        const number = normalizeNumber(data.number);
        const operatorDraft = data.operatorDraft || '';
        const userMessage = data.userMessage || '';

        if (!number || !operatorDraft) {
            socket.emit('send-result', {
                success: false,
                message: 'Número y borrador del operador son requeridos.'
            });
            return;
        }

        try {
            const userContext = detectUserContext(userMessage);
            let contextInstruction = '';
            
            if (userContext === 'wisdom') {
                contextInstruction = '\n\n[CONTEXTO: El usuario está compartiendo algo personal o emocional. Responde con sabiduría, empatía y calidez.]';
            } else if (userContext === 'commercial') {
                contextInstruction = '\n\n[CONTEXTO: El usuario está preguntando por servicios comerciales. Responde con profesionalismo y orientación a ventas.]';
            } else if (userContext === 'mixed') {
                contextInstruction = '\n\n[CONTEXTO: El usuario mezcla temas personales y comerciales. Primero responde lo personal, luego orienta lo comercial.]';
            }

            const refinementPrompt = `
Eres el asistente virtual de Agencia Nexus.

El usuario preguntó: "${userMessage}"

El operador escribió esta respuesta como guía: "${operatorDraft}"

Refina y mejora la respuesta del operador. Mantén su intención pero:
- Usa el tono cálido y profesional de Agencia Nexus
- Corrige errores ortográficos
- Mejora la estructura
- Mantén la esencia de lo que el operador quiso decir

Responde SOLO con el mensaje refinado para el usuario, sin explicaciones adicionales.
`;

            const response = await axios.post(MISTRAL_API_URL, {
                model: 'mistral-tiny',
                messages: [
                    { role: 'system', content: buildSystemPrompt() + contextInstruction },
                    { role: 'user', content: refinementPrompt }
                ],
                max_tokens: 250
            }, {
                headers: {
                    'Authorization': `Bearer ${MISTRAL_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            });

            const finalMessage = response.data.choices[0].message.content;

            await client.sendMessage(toChatId(number), finalMessage);
            
            const timestamp = new Date().toISOString();
            const sentData = {
                id: createMessageId(),
                type: 'operator-ai',
                from: 'Operador + IA',
                number,
                body: finalMessage,
                timestamp
            };

            io.emit('new-message', sentData);
            appendConversationMessage(number, sentData);
            upsertContact(number, data.name || number, finalMessage, timestamp, false);
            emitContacts();

            console.log(`Respuesta refinada enviada a ${number}: ${finalMessage}`);
            socket.emit('send-result', {
                success: true,
                message: `Respuesta enviada a ${number}.`
            });
        } catch (err) {
            console.error('Error refinando borrador:', err.message);
            socket.emit('send-result', {
                success: false,
                message: `Error procesando borrador: ${err.message}`
            });
        }
    });

    socket.on('get-call-log', (callback) => {
        callback(loadCallLog());
    });

    socket.on('clear-call-log', (callback) => {
        saveCallLog([]);
        callback([]);
    });
});

server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
