<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>N1 NEXUS VIP · Panel WhatsApp</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css" />
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
        }

        body {
            background: #0a0e14;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        /* ===== CONTENEDOR PRINCIPAL ===== */
        .dashboard {
            width: 1440px;
            max-width: 100%;
            height: 92vh;
            max-height: 860px;
            background: #111a26;
            border-radius: 28px;
            box-shadow: 0 30px 70px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(0, 212, 255, 0.06);
            display: grid;
            grid-template-columns: 1fr 380px;
            grid-template-rows: 72px 1fr 82px;
            gap: 0;
            overflow: hidden;
            position: relative;
        }

        /* ===== TOPBAR ===== */
        .topbar {
            grid-column: 1 / -1;
            grid-row: 1 / 2;
            background: rgba(17, 26, 38, 0.95);
            backdrop-filter: blur(10px);
            border-bottom: 1px solid rgba(0, 212, 255, 0.08);
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 28px;
            z-index: 10;
        }

        .topbar .brand {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .topbar .brand i {
            font-size: 26px;
            color: #00d4ff;
            filter: drop-shadow(0 0 8px rgba(0, 212, 255, 0.2));
        }

        .topbar .brand h1 {
            font-size: 20px;
            font-weight: 700;
            background: linear-gradient(135deg, #00d4ff, #00ff88);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .topbar .brand small {
            font-size: 11px;
            font-weight: 600;
            color: #7a8a9e;
            background: rgba(0, 212, 255, 0.08);
            padding: 3px 12px;
            border-radius: 40px;
            border: 1px solid rgba(0, 212, 255, 0.08);
            -webkit-text-fill-color: #7a8a9e;
        }

        .topbar .status-badge {
            display: flex;
            align-items: center;
            gap: 10px;
            background: rgba(0, 255, 136, 0.05);
            padding: 8px 20px;
            border-radius: 60px;
            border: 1px solid rgba(0, 255, 136, 0.08);
        }

        .topbar .status-badge .dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: #00ff88;
            box-shadow: 0 0 14px #00ff88;
            animation: pulse-dot 2s infinite;
        }

        .topbar .status-badge span {
            color: #c8d6e5;
            font-size: 14px;
            font-weight: 500;
        }

        @keyframes pulse-dot {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.4; transform: scale(0.85); }
        }

        /* ===== AREA PRINCIPAL (CHAT + CONTACTOS) ===== */
        .main-area {
            grid-column: 1 / 2;
            grid-row: 2 / 4;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            border-right: 1px solid rgba(0, 212, 255, 0.04);
        }

        /* ===== CONTACTOS EN GRID HORIZONTAL ===== */
        .contacts-grid-wrapper {
            padding: 12px 20px 8px 20px;
            background: #0f1722;
            border-bottom: 1px solid rgba(0, 212, 255, 0.05);
            flex-shrink: 0;
        }

        .contacts-grid-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
        }

        .contacts-grid-header h3 {
            color: #7a8a9e;
            font-size: 13px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .contacts-grid-header .search-mini {
            display: flex;
            align-items: center;
            gap: 6px;
            background: #1a2634;
            padding: 4px 12px;
            border-radius: 40px;
            border: 1px solid rgba(0, 212, 255, 0.06);
        }

        .contacts-grid-header .search-mini i {
            color: #4b5a6e;
            font-size: 12px;
        }

        .contacts-grid-header .search-mini input {
            background: transparent;
            border: none;
            padding: 6px 4px;
            color: #e6edf3;
            font-size: 13px;
            width: 120px;
            outline: none;
        }

        .contacts-grid-header .search-mini input::placeholder {
            color: #4b5a6e;
        }

        .contacts-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            max-height: 94px;
            overflow-y: auto;
            padding: 2px 0;
        }

        .contacts-grid::-webkit-scrollbar {
            width: 3px;
        }
        .contacts-grid::-webkit-scrollbar-thumb {
            background: rgba(0, 212, 255, 0.15);
            border-radius: 20px;
        }

        .contact-card {
            background: #1a2634;
            border-radius: 12px;
            padding: 8px 12px;
            display: flex;
            align-items: center;
            gap: 10px;
            cursor: pointer;
            transition: 0.15s;
            border: 1px solid transparent;
            min-width: 0;
        }

        .contact-card:hover {
            background: #1f2d3d;
            border-color: rgba(0, 212, 255, 0.1);
        }

        .contact-card.active {
            background: #1a2a38;
            border-color: #00d4ff;
            box-shadow: 0 0 20px rgba(0, 212, 255, 0.04);
        }

        .contact-card .avatar-mini {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: linear-gradient(135deg, #00d4ff, #00ff88);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 12px;
            color: #0a0e14;
            flex-shrink: 0;
        }

        .contact-card .info-mini {
            flex: 1;
            min-width: 0;
        }

        .contact-card .info-mini .name-mini {
            font-weight: 600;
            font-size: 13px;
            color: #e6edf3;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .contact-card .info-mini .number-mini {
            font-size: 11px;
            color: #5f738c;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .contact-card .badge-mini {
            font-size: 9px;
            font-weight: 700;
            background: rgba(0, 212, 255, 0.1);
            color: #00d4ff;
            padding: 2px 8px;
            border-radius: 40px;
            white-space: nowrap;
        }

        .contact-card .badge-mini.paused {
            background: rgba(255, 193, 7, 0.08);
            color: #fbbf24;
        }

        .contact-card .unread-mini {
            background: #ff3366;
            color: #fff;
            font-size: 10px;
            font-weight: 700;
            min-width: 18px;
            height: 18px;
            border-radius: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 6px;
        }

        /* ===== CHAT ===== */
        .chat-area {
            flex: 1;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }

        .chat-header {
            padding: 12px 24px;
            background: rgba(17, 26, 38, 0.6);
            border-bottom: 1px solid rgba(0, 212, 255, 0.04);
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-shrink: 0;
        }

        .chat-header .chat-user {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .chat-header .chat-user .avatar-sm {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: linear-gradient(135deg, #00d4ff, #00ff88);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 14px;
            color: #0a0e14;
        }

        .chat-header .chat-user .chat-name {
            font-weight: 600;
            font-size: 15px;
            color: #e6edf3;
        }

        .chat-header .chat-user .chat-number {
            font-size: 12px;
            color: #5f738c;
        }

        .chat-header .actions {
            display: flex;
            gap: 6px;
        }

        .chat-header .actions button {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.05);
            color: #a0b3cc;
            padding: 6px 12px;
            border-radius: 40px;
            font-size: 12px;
            font-weight: 500;
            cursor: pointer;
            transition: 0.15s;
            display: flex;
            align-items: center;
            gap: 5px;
        }

        .chat-header .actions button i {
            font-size: 12px;
        }

        .chat-header .actions button:hover {
            background: rgba(0, 212, 255, 0.06);
            border-color: rgba(0, 212, 255, 0.12);
            color: #d4e2f0;
        }

        .chat-header .actions button.danger:hover {
            background: rgba(255, 51, 102, 0.08);
            border-color: rgba(255, 51, 102, 0.12);
            color: #ff6b8a;
        }

        /* Mensajes */
        .messages {
            flex: 1;
            overflow-y: auto;
            padding: 16px 24px;
            display: flex;
            flex-direction: column;
            gap: 6px;
        }

        .messages::-webkit-scrollbar {
            width: 4px;
        }
        .messages::-webkit-scrollbar-thumb {
            background: rgba(0, 212, 255, 0.12);
            border-radius: 20px;
        }

        .msg {
            max-width: 72%;
            padding: 8px 14px;
            border-radius: 14px;
            font-size: 14px;
            line-height: 1.5;
            word-break: break-word;
            animation: fade-in 0.2s ease;
        }

        .msg.incoming {
            align-self: flex-start;
            background: #1a2634;
            border-bottom-left-radius: 4px;
            color: #e6edf3;
            border-left: 2px solid #00ff88;
        }

        .msg.outgoing {
            align-self: flex-end;
            background: #0d2a2a;
            border-bottom-right-radius: 4px;
            color: #d4f0e0;
            border-right: 2px solid #00d4ff;
        }

        .msg.ai-reply {
            align-self: flex-start;
            background: #14222e;
            border-left: 2px solid #00d4ff;
            color: #c8d6e5;
        }

        .msg.system {
            align-self: center;
            background: rgba(255, 193, 7, 0.04);
            border: 1px solid rgba(255, 193, 7, 0.06);
            color: #fbbf24;
            font-size: 13px;
            max-width: 90%;
            text-align: center;
        }

        .msg .meta {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            font-size: 10px;
            color: #5f738c;
            margin-bottom: 2px;
        }

        .msg .meta .from {
            font-weight: 500;
            color: #7a8a9e;
        }

        .msg .meta .time {
            color: #4b5a6e;
        }

        @keyframes fade-in {
            0% { opacity: 0; transform: translateY(3px); }
            100% { opacity: 1; transform: translateY(0); }
        }

        .empty-chat {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: #4b5a6e;
            text-align: center;
            gap: 8px;
        }

        .empty-chat i {
            font-size: 40px;
            color: #1a2634;
        }

        .empty-chat p {
            font-size: 14px;
        }

        /* ===== COMPOSER ===== */
        .composer {
            padding: 10px 20px 14px 20px;
            background: rgba(17, 26, 38, 0.9);
            border-top: 1px solid rgba(0, 212, 255, 0.04);
            display: flex;
            align-items: center;
            gap: 10px;
            flex-shrink: 0;
        }

        .composer .input-phone {
            background: #1a2634;
            border: 1px solid rgba(0, 212, 255, 0.05);
            border-radius: 40px;
            padding: 8px 14px;
            color: #e6edf3;
            font-size: 13px;
            width: 140px;
            outline: none;
            transition: 0.2s;
        }

        .composer .input-phone:focus {
            border-color: rgba(0, 212, 255, 0.15);
        }

        .composer .input-msg {
            flex: 1;
            background: #1a2634;
            border: 1px solid rgba(0, 212, 255, 0.05);
            border-radius: 40px;
            padding: 8px 16px;
            color: #e6edf3;
            font-size: 14px;
            outline: none;
            transition: 0.2s;
        }

        .composer .input-msg:focus {
            border-color: rgba(0, 212, 255, 0.15);
        }

        .composer .input-msg::placeholder,
        .composer .input-phone::placeholder {
            color: #4b5a6e;
        }

        /* ===== BOTÓN ENVIAR CON HERRAMIENTAS AL LADO ===== */
        .composer .send-group {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .composer .send-group .tool-btn {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.05);
            color: #7a8a9e;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            cursor: pointer;
            transition: 0.15s;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
        }

        .composer .send-group .tool-btn:hover {
            background: rgba(0, 212, 255, 0.06);
            border-color: rgba(0, 212, 255, 0.1);
            color: #c8d6e5;
        }

        .composer .send-group .tool-btn.active {
            background: rgba(0, 212, 255, 0.08);
            border-color: rgba(0, 212, 255, 0.15);
            color: #00d4ff;
        }

        .composer button.send-btn {
            background: linear-gradient(135deg, #00d4ff, #0099cc);
            border: none;
            color: #0a0e14;
            font-weight: 600;
            padding: 8px 20px;
            border-radius: 40px;
            font-size: 14px;
            cursor: pointer;
            transition: 0.15s;
            display: flex;
            align-items: center;
            gap: 6px;
            white-space: nowrap;
        }

        .composer button.send-btn:hover {
            transform: scale(1.03);
            box-shadow: 0 0 24px rgba(0, 212, 255, 0.12);
        }

        /* ===== PANEL DERECHO: TEXTOS PRECONDICIONADOS ===== */
        .right-panel {
            grid-column: 2 / -1;
            grid-row: 2 / 4;
            background: #0f1722;
            display: flex;
            flex-direction: column;
            padding: 20px 16px;
            overflow: hidden;
        }

        .right-panel .panel-title {
            color: #7a8a9e;
            font-size: 13px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 14px;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .right-panel .panel-title i {
            color: #00d4ff;
            font-size: 14px;
        }

        .predefined-list {
            display: flex;
            flex-direction: column;
            gap: 6px;
            overflow-y: auto;
            flex: 1;
        }

        .predefined-list::-webkit-scrollbar {
            width: 3px;
        }
        .predefined-list::-webkit-scrollbar-thumb {
            background: rgba(0, 212, 255, 0.1);
            border-radius: 20px;
        }

        .predefined-item {
            background: #1a2634;
            border-radius: 12px;
            padding: 10px 14px;
            cursor: pointer;
            transition: 0.15s;
            border: 1px solid transparent;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .predefined-item:hover {
            background: #1f2d3d;
            border-color: rgba(0, 212, 255, 0.06);
            transform: translateX(2px);
        }

        .predefined-item .emoji {
            font-size: 18px;
            flex-shrink: 0;
        }

        .predefined-item .text-preview {
            flex: 1;
            font-size: 13px;
            color: #c8d6e5;
            line-height: 1.4;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        .predefined-item .badge-tag {
            font-size: 9px;
            font-weight: 600;
            background: rgba(0, 212, 255, 0.06);
            color: #5f738c;
            padding: 2px 10px;
            border-radius: 40px;
            white-space: nowrap;
            border: 1px solid rgba(0, 212, 255, 0.04);
        }

        /* ===== DRAFT PANEL (dentro del chat) ===== */
        .draft-panel {
            display: none;
            padding: 12px 20px 14px 20px;
            background: rgba(17, 26, 38, 0.97);
            border-top: 1px solid rgba(168, 85, 247, 0.08);
            flex-shrink: 0;
        }

        .draft-panel.open {
            display: block;
        }

        .draft-panel .draft-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
        }

        .draft-panel .draft-header h4 {
            color: #c084fc;
            font-weight: 600;
            font-size: 13px;
            display: flex;
            align-items: center;
            gap: 8px;
        }

        .draft-panel .draft-header button {
            background: transparent;
            border: none;
            color: #5f738c;
            font-size: 18px;
            cursor: pointer;
        }

        .draft-panel .draft-user-msg {
            background: #1a2634;
            border-radius: 10px;
            padding: 8px 12px;
            margin-bottom: 10px;
            border-left: 2px solid #a855f7;
        }

        .draft-panel .draft-user-msg strong {
            font-size: 10px;
            color: #7a8a9e;
            text-transform: uppercase;
            letter-spacing: 0.3px;
        }

        .draft-panel .draft-user-msg p {
            color: #e6edf3;
            font-size: 13px;
            margin-top: 2px;
        }

        .draft-panel textarea {
            width: 100%;
            background: #111a26;
            border: 1px solid rgba(168, 85, 247, 0.08);
            border-radius: 10px;
            padding: 10px 14px;
            color: #e6edf3;
            font-size: 13px;
            resize: vertical;
            min-height: 60px;
            outline: none;
            font-family: inherit;
            transition: 0.2s;
        }

        .draft-panel textarea:focus {
            border-color: rgba(168, 85, 247, 0.2);
        }

        .draft-panel .draft-actions {
            display: flex;
            gap: 8px;
            margin-top: 8px;
        }

        .draft-panel .draft-actions button {
            padding: 8px 18px;
            border-radius: 40px;
            font-weight: 600;
            font-size: 12px;
            border: none;
            cursor: pointer;
            transition: 0.15s;
        }

        .draft-panel .draft-actions .btn-send {
            background: linear-gradient(135deg, #a855f7, #7c3aed);
            color: #fff;
            flex: 1;
        }

        .draft-panel .draft-actions .btn-send:hover {
            box-shadow: 0 0 20px rgba(168, 85, 247, 0.15);
        }

        .draft-panel .draft-actions .btn-cancel {
            background: rgba(255, 255, 255, 0.03);
            color: #7a8a9e;
            border: 1px solid rgba(255, 255, 255, 0.04);
        }

        .draft-panel .draft-actions .btn-cancel:hover {
            background: rgba(255, 255, 255, 0.05);
        }

        /* ===== RESPONSIVE ===== */
        @media (max-width: 1100px) {
            .dashboard {
                grid-template-columns: 1fr;
                grid-template-rows: 72px auto 1fr auto;
                max-height: none;
                height: auto;
            }

            .main-area {
                grid-column: 1 / -1;
                grid-row: 2 / 3;
                border-right: none;
                min-height: 500px;
            }

            .right-panel {
                grid-column: 1 / -1;
                grid-row: 3 / 4;
                border-top: 1px solid rgba(0, 212, 255, 0.04);
                min-height: 200px;
                max-height: 280px;
            }

            .composer {
                grid-column: 1 / -1;
                grid-row: 4 / 5;
            }

            .contacts-grid {
                grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            }
        }

        @media (max-width: 700px) {
            .dashboard {
                border-radius: 16px;
            }

            .topbar {
                padding: 0 16px;
                flex-wrap: wrap;
            }

            .topbar .brand h1 {
                font-size: 16px;
            }

            .topbar .status-badge span {
                font-size: 12px;
            }

            .contacts-grid {
                grid-template-columns: 1fr 1fr;
            }

            .composer {
                flex-wrap: wrap;
                gap: 6px;
            }

            .composer .input-phone {
                width: 100%;
            }

            .composer .send-group {
                width: 100%;
                justify-content: flex-end;
            }

            .chat-header {
                flex-wrap: wrap;
                padding: 10px 16px;
            }

            .chat-header .actions button {
                font-size: 11px;
                padding: 4px 10px;
            }

            .messages {
                padding: 12px 14px;
            }

            .msg {
                max-width: 90%;
                font-size: 13px;
            }

            .right-panel {
                padding: 14px;
            }
        }
    </style>
</head>
<body>

<div class="dashboard">

    <!-- ===== TOPBAR ===== -->
    <header class="topbar">
        <div class="brand">
            <i class="fas fa-bolt"></i>
            <h1>N1 NEXUS <small>VIP</small></h1>
        </div>
        <div class="status-badge">
            <span class="dot"></span>
            <span id="statusText">Conectado</span>
        </div>
    </header>

    <!-- ===== AREA PRINCIPAL ===== -->
    <div class="main-area">

        <!-- CONTACTOS EN GRID HORIZONTAL (3 columnas) -->
        <div class="contacts-grid-wrapper">
            <div class="contacts-grid-header">
                <h3><i class="fas fa-users" style="margin-right: 6px;"></i> Contactos activos</h3>
                <div class="search-mini">
                    <i class="fas fa-search"></i>
                    <input id="contactSearch" type="text" placeholder="Filtrar..." />
                </div>
            </div>
            <div class="contacts-grid" id="contactGrid">
                <!-- Renderizado por JS -->
            </div>
        </div>

        <!-- CHAT -->
        <div class="chat-area">
            <!-- Cabecera del chat -->
            <div class="chat-header" id="chatHeader">
                <div class="chat-user">
                    <div class="avatar-sm" id="chatAvatar">N</div>
                    <div>
                        <div class="chat-name" id="chatName">Selecciona un chat</div>
                        <div class="chat-number" id="chatNumber">+57 300 000 0000</div>
                    </div>
                </div>
                <div class="actions" id="chatActions">
                    <button id="toggleBotBtn"><i class="fas fa-robot"></i> IA</button>
                    <button id="draftBtn"><i class="fas fa-pen-fancy"></i> Respuesta</button>
                    <button id="markReadBtn"><i class="fas fa-check-double"></i></button>
                    <button id="deleteChatBtn" class="danger"><i class="fas fa-trash-alt"></i></button>
                </div>
            </div>

            <!-- Mensajes -->
            <div class="messages" id="messagesBox">
                <div class="empty-chat">
                    <i class="fas fa-comment-dots"></i>
                    <p>Selecciona un contacto para ver la conversación</p>
                </div>
            </div>

            <!-- Panel de borrador (draft) -->
            <div class="draft-panel" id="draftPanel">
                <div class="draft-header">
                    <h4><i class="fas fa-feather-alt"></i> Escribe tu respuesta</h4>
                    <button id="closeDraftBtn">&times;</button>
                </div>
                <div class="draft-user-msg">
                    <strong>Mensaje del usuario:</strong>
                    <p id="draftUserMsg">—</p>
                </div>
                <textarea id="draftText" placeholder="Escribe tu respuesta aquí... La IA la refinará antes de enviar."></textarea>
                <div class="draft-actions">
                    <button class="btn-send" id="sendDraftBtn"><i class="fas fa-paper-plane"></i> Enviar a IA</button>
                    <button class="btn-cancel" id="cancelDraftBtn">Cancelar</button>
                </div>
            </div>

            <!-- COMPOSER con herramientas al lado del botón enviar -->
            <div class="composer">
                <input class="input-phone" id="phoneInput" type="text" placeholder="Número destino" />
                <input class="input-msg" id="msgInput" type="text" placeholder="Escribe un mensaje manual..." />
                <div class="send-group">
                    <button class="tool-btn" id="emojiBtn" title="Emojis"><i class="fas fa-smile"></i></button>
                    <button class="tool-btn" id="attachBtn" title="Adjuntar"><i class="fas fa-paperclip"></i></button>
                    <button class="tool-btn active" id="aiAssistBtn" title="Asistente IA"><i class="fas fa-robot"></i></button>
                    <button class="send-btn" id="sendBtn"><i class="fas fa-paper-plane"></i> Enviar</button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===== PANEL DERECHO: TEXTOS PRECONDICIONADOS ===== -->
    <div class="right-panel">
        <div class="panel-title">
            <i class="fas fa-comment-dots"></i> Textos preacondicionados
            <span style="margin-left: auto; font-size: 11px; color: #4b5a6e; font-weight: 400;">click para usar</span>
        </div>
        <div class="predefined-list" id="predefinedList">
            <!-- Los textos predefinidos se renderizan acá -->
        </div>
    </div>
</div>

<!-- ===== SOCKET.IO ===== -->
<script src="/socket.io/socket.io.js"></script>
<script>
    (function() {
        // ---- Referencias ----
        const socket = io();
        const statusText = document.getElementById('statusText');
        const contactSearch = document.getElementById('contactSearch');
        const contactGrid = document.getElementById('contactGrid');
        const messagesBox = document.getElementById('messagesBox');
        const chatName = document.getElementById('chatName');
        const chatNumber = document.getElementById('chatNumber');
        const chatAvatar = document.getElementById('chatAvatar');
        const phoneInput = document.getElementById('phoneInput');
        const msgInput = document.getElementById('msgInput');
        const sendBtn = document.getElementById('sendBtn');
        const toggleBotBtn = document.getElementById('toggleBotBtn');
        const draftBtn = document.getElementById('draftBtn');
        const markReadBtn = document.getElementById('markReadBtn');
        const deleteChatBtn = document.getElementById('deleteChatBtn');
        const draftPanel = document.getElementById('draftPanel');
        const closeDraftBtn = document.getElementById('closeDraftBtn');
        const draftUserMsg = document.getElementById('draftUserMsg');
        const draftText = document.getElementById('draftText');
        const sendDraftBtn = document.getElementById('sendDraftBtn');
        const cancelDraftBtn = document.getElementById('cancelDraftBtn');
        const predefinedList = document.getElementById('predefinedList');

        // ---- Estado ----
        let contacts = [];
        let conversations = {};
        let selectedNumber = '';

        // ---- Textos predefinidos ----
        const predefinedTexts = [
            { emoji: '👋', text: '¡Hola! ¿Cómo estás hoy? ¿En qué puedo ayudarte?', tag: 'Saludo' },
            { emoji: '😊', text: '¡Qué hermoso compartir ese amor por la comida! ¿Qué te gustaría pedir?', tag: 'Food Lover' },
            { emoji: '🍽️', text: '¡Claro que sí, "food lover"! 😊 Tenemos opciones deliciosas para ti.', tag: 'Food' },
            { emoji: '🌿', text: '¡Qué frescura, amante de lo natural! Te encantarán nuestros productos.', tag: 'Natural' },
            { emoji: '🎉', text: '¡Gracias por tu mensaje! Estamos aquí para servirte con excelencia.', tag: 'Servicio' },
            { emoji: '🤝', text: 'Cambio o vengo figuras del mundo... ¿Qué te interesa intercambiar?', tag: 'Intercambio' },
            { emoji: '✨', text: 'Entre la oscuridad y la calma, siempre hay una luz que guía. ¿Cómo puedo ayudarte?', tag: 'Inspiración' },
            { emoji: '🔥', text: '¡Qué hambre, food lover! 😊 ¿Qué antojo tienes hoy?', tag: 'Antojo' }
        ];

        // ---- Helpers ----
        function normalizeNumber(value) {
            const raw = String(value || '').trim();
            if (raw.includes('@')) return raw.replace('@c.us', '');
            return raw.replace(/\D/g, '').replace(/^00/, '');
        }

        function escapeHtml(text) {
            if (!text) return '';
            return String(text).replace(/[&<>"']/g, (m) => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;',
                '"': '&quot;', "'": '&#039;'
            }[m]));
        }

        function formatTime(ts) {
            if (!ts) return '';
            try { return new Date(ts).toLocaleString(); } catch { return ''; }
        }

        function getInitials(name) {
            if (!name) return '?';
            return name.substring(0, 2).toUpperCase();
        }

        function getContact(number) {
            return contacts.find(c => normalizeNumber(c.number) === normalizeNumber(number));
        }

        // ---- Render: Contactos en grid horizontal (3 columnas) ----
        function renderContacts() {
            const query = contactSearch.value.trim().toLowerCase();
            contactGrid.innerHTML = '';

            const filtered = contacts.filter(c => {
                const text = `${c.name || ''} ${c.number || ''} ${c.lastMessage || ''}`.toLowerCase();
                return text.includes(query);
            });

            if (filtered.length === 0) {
                contactGrid.innerHTML = `
                    <div style="grid-column: 1 / -1; text-align: center; color: #4b5a6e; font-size: 13px; padding: 10px 0;">
                        <i class="fas fa-users" style="display: block; margin-bottom: 4px;"></i>
                        No hay contactos
                    </div>
                `;
                return;
            }

            filtered.forEach(contact => {
                const number = normalizeNumber(contact.number);
                const displayName = contact.name || number;
                const isActive = number === selectedNumber;
                const botPaused = contact.botEnabled === false;
                const unread = contact.unreadCount || 0;

                const card = document.createElement('div');
                card.className = `contact-card${isActive ? ' active' : ''}`;

                card.innerHTML = `
                    <div class="avatar-mini">${getInitials(displayName)}</div>
                    <div class="info-mini">
                        <div class="name-mini">${escapeHtml(displayName)}</div>
                        <div class="number-mini">${escapeHtml(number)}</div>
                    </div>
                    ${unread > 0 ? `<div class="unread-mini">${unread}</div>` : ''}
                    <span class="badge-mini${botPaused ? ' paused' : ''}">${botPaused ? 'PAUSA' : 'IA'}</span>
                `;

                card.addEventListener('click', () => selectContact(number, contact.name || number));
                contactGrid.appendChild(card);
            });
        }

        // ---- Render: Textos predefinidos ----
        function renderPredefined() {
            predefinedList.innerHTML = '';
            predefinedTexts.forEach(item => {
                const div = document.createElement('div');
                div.className = 'predefined-item';
                div.innerHTML = `
                    <span class="emoji">${item.emoji}</span>
                    <span class="text-preview">${escapeHtml(item.text)}</span>
                    <span class="badge-tag">${item.tag}</span>
                `;
                div.addEventListener('click', () => {
                    // Insertar el texto en el input de mensaje
                    msgInput.value = item.text;
                    msgInput.focus();
                });
                predefinedList.appendChild(div);
            });
        }

        // ---- Render: Conversación ----
        function renderConversation() {
            const contact = getContact(selectedNumber);
            const displayName = contact ? contact.name || selectedNumber : selectedNumber || 'Sin contacto';
            chatName.textContent = displayName;
            chatNumber.textContent = selectedNumber || '+57 300 000 0000';
            chatAvatar.textContent = getInitials(displayName);

            const botPaused = contact ? contact.botEnabled === false : false;
            toggleBotBtn.innerHTML = botPaused
                ? '<i class="fas fa-play"></i> IA'
                : '<i class="fas fa-pause"></i> IA';

            messagesBox.innerHTML = '';

            if (!selectedNumber) {
                messagesBox.innerHTML = `
                    <div class="empty-chat">
                        <i class="fas fa-comment-dots"></i>
                        <p>Selecciona un contacto para ver la conversación</p>
                    </div>
                `;
                return;
            }

            const msgs = conversations[selectedNumber] || [];
            if (msgs.length === 0) {
                messagesBox.innerHTML = `
                    <div class="empty-chat" style="padding: 30px 0;">
                        <i class="fas fa-inbox" style="font-size: 28px;"></i>
                        <p>No hay mensajes aún</p>
                    </div>
                `;
                return;
            }

            msgs.forEach(msg => {
                const div = document.createElement('div');
                let typeClass = 'incoming';
                if (msg.type === 'outgoing' || msg.type === 'manual') typeClass = 'outgoing';
                else if (msg.type === 'ai-reply') typeClass = 'ai-reply';
                else if (msg.type === 'system') typeClass = 'system';

                div.className = `msg ${typeClass}`;

                let fromLabel = 'Recibido';
                if (msg.type === 'outgoing' || msg.type === 'manual') fromLabel = 'Enviado';
                else if (msg.type === 'ai-reply') fromLabel = 'IA';
                else if (msg.type === 'system') fromLabel = 'Sistema';

                div.innerHTML = `
                    <div class="meta">
                        <span class="from">${fromLabel}</span>
                        <span class="time">${formatTime(msg.timestamp)}</span>
                    </div>
                    <div>${escapeHtml(msg.body)}</div>
                `;

                messagesBox.appendChild(div);
            });

            messagesBox.scrollTop = messagesBox.scrollHeight;
        }

        // ---- Seleccionar contacto ----
        function selectContact(number, name = '') {
            selectedNumber = normalizeNumber(number);
            phoneInput.value = selectedNumber;
            renderContacts();
            renderConversation();
            socket.emit('mark-read', { number: selectedNumber });
            msgInput.focus();
        }

        // ---- Enviar mensaje manual ----
        function sendManualMessage() {
            const number = normalizeNumber(phoneInput.value);
            const message = msgInput.value.trim();
            if (!number || !message) return;

            const contact = getContact(number);
            socket.emit('send-message', {
                number,
                message,
                name: contact ? contact.name || number : number
            });
            msgInput.value = '';
        }

        // ---- Borrar chat ----
        function deleteChat() {
            if (!selectedNumber) return;
            if (!confirm('¿Borrar este chat?')) return;
            socket.emit('delete-chat', { number: selectedNumber });
            selectedNumber = '';
            phoneInput.value = '';
            renderContacts();
            renderConversation();
        }

        // ---- Panel de borrador ----
        function openDraft() {
            if (!selectedNumber) return;
            const msgs = conversations[selectedNumber] || [];
            const lastUserMsg = msgs.filter(m => m.type === 'incoming').pop();
            if (!lastUserMsg) {
                const div = document.createElement('div');
                div.className = 'msg system';
                div.textContent = 'No hay mensajes del usuario para responder.';
                messagesBox.appendChild(div);
                messagesBox.scrollTop = messagesBox.scrollHeight;
                return;
            }

            draftUserMsg.textContent = lastUserMsg.body;
            draftText.value = '';
            draftPanel.classList.add('open');
            draftText.focus();
        }

        function closeDraft() {
            draftPanel.classList.remove('open');
        }

        function sendDraft() {
            const text = draftText.value.trim();
            if (!text || !selectedNumber) return;

            const msgs = conversations[selectedNumber] || [];
            const lastUserMsg = msgs.filter(m => m.type === 'incoming').pop();

            socket.emit('submit-operator-draft', {
                number: selectedNumber,
                operatorDraft: text,
                userMessage: lastUserMsg ? lastUserMsg.body : '',
                name: getContact(selectedNumber)?.name || selectedNumber
            });

            closeDraft();
            const div = document.createElement('div');
            div.className = 'msg system';
            div.textContent = '✏️ Enviando a la IA para refinar...';
            messagesBox.appendChild(div);
            messagesBox.scrollTop = messagesBox.scrollHeight;
        }

        // ---- Merge de mensajes (socket) ----
        function mergeMessage(msg) {
            if (!msg.number) return;
            const key = normalizeNumber(msg.number);
            if (!conversations[key]) conversations[key] = [];

            const exists = conversations[key].some(item => item.id && item.id === msg.id);
            if (!exists) {
                conversations[key].push(msg);
            }

            if (selectedNumber === key) {
                renderConversation();
            }
            renderContacts();
        }

        // ---- SOCKET EVENTS ----
        socket.on('status', (text) => {
            statusText.textContent = text || 'Conectado';
        });

        socket.on('contacts', (data) => {
            contacts = data || [];
            renderContacts();
        });

        socket.on('conversations', (data) => {
            conversations = data || {};
            renderConversation();
        });

        socket.on('new-message', (msg) => {
            mergeMessage(msg);
        });

        socket.on('send-result', (result) => {
            if (result && result.message) {
                const div = document.createElement('div');
                div.className = `msg system${result.success ? '' : ' error'}`;
                div.textContent = result.success ? `✅ ${result.message}` : `❌ ${result.message}`;
                messagesBox.appendChild(div);
                messagesBox.scrollTop = messagesBox.scrollHeight;
            }
        });

        // ---- EVENT LISTENERS DOM ----
        sendBtn.addEventListener('click', sendManualMessage);
        msgInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendManualMessage(); });
        contactSearch.addEventListener('input', renderContacts);

        toggleBotBtn.addEventListener('click', () => {
            if (!selectedNumber) return;
            const contact = getContact(selectedNumber);
            const current = contact ? contact.botEnabled !== false : true;
            socket.emit('set-bot-enabled', { number: selectedNumber, enabled: !current });
        });

        draftBtn.addEventListener('click', openDraft);
        closeDraftBtn.addEventListener('click', closeDraft);
        cancelDraftBtn.addEventListener('click', closeDraft);
        sendDraftBtn.addEventListener('click', sendDraft);

        markReadBtn.addEventListener('click', () => {
            if (!selectedNumber) return;
            socket.emit('mark-read', { number: selectedNumber });
        });

        deleteChatBtn.addEventListener('click', deleteChat);

        // Botones de herramientas (solo UI)
        document.getElementById('emojiBtn').addEventListener('click', () => {
            msgInput.value += ' 😊';
            msgInput.focus();
        });

        document.getElementById('attachBtn').addEventListener('click', () => {
            alert('Función de adjuntar archivos (próximamente)');
        });

        document.getElementById('aiAssistBtn').addEventListener('click', function() {
            this.classList.toggle('active');
        });

        // ---- Inicializar ----
        renderContacts();
        renderConversation();
        renderPredefined();

        console.log('N1 NEXUS VIP · Panel iniciado ✅');
    })();
</script>
</body>
</html>