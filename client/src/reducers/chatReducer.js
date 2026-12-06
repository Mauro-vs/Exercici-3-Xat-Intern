export const GENERAL_CHAT_ID = 'general';

export const CHAT_ACTIONS = {
  USERS_LOADED: 'USERS_LOADED',
  ONLINE_UPDATED: 'ONLINE_UPDATED',
  CHAT_OPENED: 'CHAT_OPENED',
  MESSAGES_LOADED: 'MESSAGES_LOADED',
  MESSAGE_RECEIVED: 'MESSAGE_RECEIVED',
  MESSAGES_SEEN: 'MESSAGES_SEEN',
};

export const initialChatState = {
  users: [], // [{ _id, username, role, unread }]
  onlineIds: [], // ids de usuarios conectados
  activeChatId: null, // 'general' o id del usuario con el que hablo
  messages: [], // conversación abierta
  loadingMessages: false,
  generalUnread: 0, // no leídos del general (solo en memoria)
};

// ¿A qué chat pertenece un mensaje desde mi punto de vista?
export function getChatId(message, myId) {
  if (message.to === null) return GENERAL_CHAT_ID;
  return message.from === myId ? message.to : message.from;
}

// Función pura: recibe el estado y una acción y devuelve el estado nuevo (sin mutar)
export function chatReducer(state, action) {
  switch (action.type) {
    case CHAT_ACTIONS.USERS_LOADED:
      return { ...state, users: action.users };

    case CHAT_ACTIONS.ONLINE_UPDATED:
      return { ...state, onlineIds: action.ids };

    case CHAT_ACTIONS.CHAT_OPENED: {
      const isGeneral = action.chatId === GENERAL_CHAT_ID;
      return {
        ...state,
        activeChatId: action.chatId,
        messages: [],
        loadingMessages: true,
        // Al abrir un chat, sus no leídos pasan a 0
        generalUnread: isGeneral ? 0 : state.generalUnread,
        users: isGeneral
          ? state.users
          : state.users.map((u) => (u._id === action.chatId ? { ...u, unread: 0 } : u)),
      };
    }

    case CHAT_ACTIONS.MESSAGES_LOADED:
      // Si mientras cargaba cambié de chat, esta respuesta ya no sirve
      if (action.chatId !== state.activeChatId) return state;
      return { ...state, messages: action.messages, loadingMessages: false };

    case CHAT_ACTIONS.MESSAGE_RECEIVED: {
      const { message, myId } = action;
      const chatId = getChatId(message, myId);

      // Es del chat abierto → lo añado (evitando duplicados)
      if (chatId === state.activeChatId) {
        if (state.messages.some((m) => m._id === message._id)) return state;
        return { ...state, messages: [...state.messages, message] };
      }

      // Lo he enviado yo (desde otra pestaña) → no cuenta como no leído
      if (message.from === myId) return state;

      if (chatId === GENERAL_CHAT_ID) {
        return { ...state, generalUnread: state.generalUnread + 1 };
      }

      return {
        ...state,
        users: state.users.map((u) => (u._id === chatId ? { ...u, unread: u.unread + 1 } : u)),
      };
    }

    case CHAT_ACTIONS.MESSAGES_SEEN:
      // "by" ha leído mis mensajes: si es el chat abierto, marco los míos como vistos
      if (action.by !== state.activeChatId) return state;
      return {
        ...state,
        messages: state.messages.map((m) => (m.to === action.by ? { ...m, seen: true } : m)),
      };

    default:
      throw new Error(`Acción desconocida: ${action.type}`);
  }
}
