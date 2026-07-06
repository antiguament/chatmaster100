# Especificación Técnica del Bot de WhatsApp

## Tecnologías y Dependencias
- **Backend**: Node.js (v22.15.0) con Express.js
- **Comunicación Web**: Socket.IO para conexiones en tiempo real
- **Integración WhatsApp**: Bibliotecas oficiales de WhatsApp Web.js
- **IA de Respuestas**:Exchange de mensajes a través de API de Mistral
- **Dependencias Clave**: `axios`, `qrcode`, `ws`, `yaml`, `jsonwebtoken`

## Funciones Principales
1. **Gestión Automática de Contactos**:
   - Registro automático de nuevos contactos
   - Seguimiento de conversaciones y estado
2. **Respuestas Inteligentes**:
   - Respuestas generadas a través de IA Generativa (modelo: mistral-tiny)
   - Customizaciones a través de base de conocimiento (bot-knowledge.json)
3. **Interfaz Web**:
   - Acceso a estado de contactos, mensajes y acciones remotas (encendido/apagado de IA)
4. **Administración de Chat**:
   - Eliminación de conversaciones
   - Modificación del estado de IA por contacto

## Flujo de Trabajo
1. **Iniciación**:
   - Genera QR de autenticación de WhatsApp
   - Escaneo del QR para conectar sesiún
2. **Procesamiento de Mensajes**:
   - Detección de mensajes entrantes
   - Extracción del número de WhatsApp del mensaje
3. **Consulta a IA**:
   - Envía el mensaje al endpoint de Mistral API
   - Recibe resposta generada
4. **Respuesta Final**:
   - Envia la respuesta al contacto
   - Actualiza el estado del contacto
5. **Interfaz Web**:
   - Actualizaciones en tiempo real a través de Socket.IO

## Configuración Actual
- Puerto de servidor: 3050
- IA habilitada por defecto para todos los contactos
- Límites de mensajes por conversación: 300