const fs = require('fs');
const path = require('path');

const clientPath = path.join(__dirname, 'node_modules', 'whatsapp-web.js', 'src', 'Client.js');

console.log('[PATCH] Aplicando parche call_log para whatsapp-web.js...');

try {
    let content = fs.readFileSync(clientPath, 'utf8');
    let patched = 0;

    // Patch 1: Msg.on('add') - line ~1130
    const addPattern = /if \(!msg\.isNewMsg\) return;\n\n\s*if \(msg\.type !== 'ciphertext'\)/;
    if (addPattern.test(content)) {
        content = content.replace(
            addPattern,
            "if (!msg.isNewMsg && msg.type !== 'call_log') return;\n\n                if (msg.type !== 'ciphertext')"
        );
        patched++;
        console.log('[PATCH] Patch 1 aplicado: Msg.on("add") - call_log permitido');
    }

    // Patch 2: onRemoveMessageEvent - line ~756
    const removePattern = /'onRemoveMessageEvent',\s*\(msg\) => \{\s*if \(!msg\.isNewMsg\) return;/;
    if (removePattern.test(content)) {
        content = content.replace(
            removePattern,
            "'onRemoveMessageEvent',\n            (msg) => {\n                if (!msg.isNewMsg && msg.type !== 'call_log') return;"
        );
        patched++;
        console.log('[PATCH] Patch 2 aplicado: onRemoveMessageEvent - call_log permitido');
    }

    // Patch 3: Msg.on('remove') - line ~1052
    const removeMsgPattern = /Msg\.on\('remove', \(msg\) => \{\s*if \(msg\.isNewMsg\)\s*window\.onRemoveMessageEvent/;
    if (removeMsgPattern.test(content)) {
        content = content.replace(
            removeMsgPattern,
            "Msg.on('remove', (msg) => {\n                if (msg.isNewMsg || msg.type === 'call_log')\n                    window.onRemoveMessageEvent"
        );
        patched++;
        console.log('[PATCH] Patch 3 aplicado: Msg.on("remove") - call_log permitido');
    }

    if (patched > 0) {
        fs.writeFileSync(clientPath, content, 'utf8');
        console.log(`[PATCH] ${patched} parche(s) aplicado(s) exitosamente`);
    } else {
        console.log('[PATCH] Los parches ya estan aplicados o no se encontraron los patrones');
    }
} catch (err) {
    console.error('[PATCH] Error:', err.message);
}
