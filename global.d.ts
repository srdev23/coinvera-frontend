declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (request: { method: string, params?: any[] }) => Promise<any>;
      providers?: any[];
    } | null;
    solana?: {
      isPhantom?: boolean;
      connect: () => Promise<{ publicKey: { toString: () => string } }>;
      publicKey?: { toString: () => string };
    } | null;
    phantom?: {
      solana: {
        isPhantom?: boolean;
        connect: () => Promise<{ publicKey: { toString: () => string } }>;
      };
    } | null;
    tronWeb?: {
      defaultAddress: { base58: string };
      request: (request: { method: string }) => Promise<any>;
    } | null;
  }
}

export {};