import { PaymentNetwork } from "./types";

let wsolPrice = 150;
let wbnbPrice = 600;
let wtronPrice = 0.24;

const wTokenAddress = {
  solana: "So11111111111111111111111111111111111111112",
  bsc: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c",
  tron: "TNUC9Qb1rRpS5CbWLmNMxXBjyFoydXjWFR",
};
const fetchWtokenPrice = async (
  chainId: PaymentNetwork
): Promise<number> => {
  try{
    const response = await fetch(
      `https://api.dexscreener.com/tokens/v1/${chainId}/${wTokenAddress[chainId]}`
    );
    const data = await response.json();
    return data[0].priceUsd;
  }catch(e){
    return 0;
  }
};

async function updateWtokenPrice() {
  const prices = await Promise.all([
    fetchWtokenPrice("solana"),
    fetchWtokenPrice("bsc"),
    fetchWtokenPrice("tron"),
  ]);
  if(prices[0] === 0 || prices[1] === 0 || prices[2] === 0){
    return;
  }
  wsolPrice = prices[0];
  wbnbPrice = prices[1];
  wtronPrice = prices[2];
  await new Promise((resolve) => setTimeout(resolve, 60 * 1000));
  updateWtokenPrice();
}

updateWtokenPrice();
export const getWtokenPrice = (chainId: PaymentNetwork) => {
  switch (chainId) {
    case "solana":
      return wsolPrice;
    case "bsc":
      return wbnbPrice;
    case "tron":
      return wtronPrice;
    default:
      throw new Error("Invalid chainId");
  }
};
