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
  activeUserId: null, // con quién estoy hablando
  messages: [], // conversación abierta
  loadingMessages: false,
};

// Función pura: recibe el estado y una acción y devuelve el estado nuevo (sin mutar)
export function chatReducer(state, action) {
  switch (action.type) {
    case CHAT_ACTIONS.USERS_LOADED:
      return { ...state, users: action.users };

    case CHAT_ACTIONS.ONLINE_UPDATED:
      return { ...state, onlineIds: action.ids };

    case CHAT_ACTIONS.CHAT_OPENED:
      return {
        ...state,
        activeUserId: action.userId,
        messages: [],
        loadingMessages: true,
        // Al abrir el chat, sus no leídos pasan a 0
        users: state.users.map((u) => (u._id === action.userId ? { ...u, unread: 0 } : u)),
      };

    case CHAT_ACTIONS.MESSAGES_LOADED:
      // Si mientras cargaba cambié de chat, esta respuesta ya no sirve
      if (action.userId !== state.activeUserId) return state;
      return { ...state, messages: action.messages, loadingMessages: false };

    case CHAT_ACTIONS.MESSAGE_RECEIVED: {
      const { message, myId } = action;
      const otherId = message.from === myId ? message.to : message.from;

      // Es de la conversación abierta → lo añado (evitando duplicados)
      if (otherId === state.activeUserId) {
        if (state.messages.some((m) => m._id === message._id)) return state;
        return { ...state, messages: [...state.messages, message] };
      }

      // Lo he enviado yo desde otra pestaña a otro chat → nada que hacer
      if (message.from === myId) return state;

      // Me lo envía alguien cuyo chat no tengo abierto → +1 no leído
      return {
        ...state,
        users: state.users.map((u) => (u._id === otherId ? { ...u, unread: u.unread + 1 } : u)),
      };
    }

    case CHAT_ACTIONS.MESSAGES_SEEN:
      // "by" ha leído mis mensajes: si es el chat abierto, marco los míos como vistos
      if (action.by !== state.activeUserId) return state;
      return {
        ...state,
        messages: state.messages.map((m) => (m.to === action.by ? { ...m, seen: true } : m)),
      };

    default:
      throw new Error(`Acción desconocida: ${action.type}`);
  }
}
