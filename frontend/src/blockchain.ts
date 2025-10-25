// frontend/src/blockchain.ts
    import { createPublicClient, http, type Address } from 'viem';
    import { sepolia } from 'viem/chains';
    import { NFT_CONTRACT_ADDRESS, SEPOLIA_RPC_URL } from './config';

    // NFTコントラクトと会話するための最小限の定義 (ABI)
    const nftAbi = [
      {
        name: 'balanceOf',
        type: 'function',
        stateMutability: 'view',
        inputs: [{ type: 'address', name: 'owner' }],
        outputs: [{ type: 'uint256', name: '' }],
      },
    ] as const;

    // viemのクライアントを作成
    const client = createPublicClient({
      chain: sepolia,
      transport: http(SEPOLIA_RPC_URL),
    });

    // ユーザーがNFTを持っているかチェックする関数
    export const checkOwnership = async (userAddress: Address): Promise<boolean> => {
      // userAddressが未定義の場合は、所有していないと判断
      if (!userAddress) return false;
      
      try {
        const balance = await client.readContract({
          address: NFT_CONTRACT_ADDRESS,
          abi: nftAbi,
          functionName: 'balanceOf',
          args: [userAddress],
        });

        console.log("Checking ownership for:", userAddress);
        console.log("NFT Balance:", balance);
        
        // BigIntの比較。残高が0より大きい (つまり1以上)ならtrue
        return balance > 0n;
      } catch (error) {
        console.error("Error checking ownership:", error);
        return false;
      }
    };