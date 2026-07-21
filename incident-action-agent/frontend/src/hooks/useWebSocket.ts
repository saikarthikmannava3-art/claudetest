import { useState } from 'react';

// WebSocket disabled — not needed for now
export const useWebSocket = () => {
  return {
    isConnected: true,
    lastMessage: null as any,
    sendMessage: (_message: any) => {},
  };
};
