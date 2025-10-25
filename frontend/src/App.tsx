// frontend/src/App.tsx
import { useState, useEffect } from 'react';
import { WagmiProvider, createConfig, http, useAccount, useConnect } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { injected } from 'wagmi/connectors';
import { checkOwnership } from './blockchain';
import { SECRET_MESSAGE } from './config';
import secretImage from '/secret-image.png'; // publicディレクトリに画像を置く

// wagmiの設定
const config = createConfig({
  chains: [sepolia],
  connectors: [injected()], // MetaMaskなどのブラウザウォレットを有効にする
  transports: {
    [sepolia.id]: http(),
  },
});

// --- ウォレット接続ボタン ---
function ConnectWallet() {
  const { connect } = useConnect();
  const { address, isConnected } = useAccount();

  if (isConnected) {
    return <p>接続済み: {address}</p>;
  }
  return <button onClick={() => connect({ connector: injected() })}>ウォレットを接続</button>;
}

// --- 秘密の情報を表示するコンポーネント ---
function SecretViewer() {
  const { address, isConnected } = useAccount();
  const [isOwner, setIsOwner] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyOwnership = async () => {
      if (isConnected && address) {
        setIsLoading(true);
        const ownsNft = await checkOwnership(address);
        setIsOwner(ownsNft);
        setIsLoading(false);
      } else {
        setIsLoading(false);
        setIsOwner(false);
      }
    };
    verifyOwnership();
  }, [address, isConnected]);

  if (!isConnected) {
    return <p>ウォレットを接続して、所有権を確認してください。</p>;
  }
  if (isLoading) {
    return <p>所有権を確認中...</p>;
  }

  return isOwner ? (
    <div>
      <h2>🎉 アクセスが許可されました 🎉</h2>
      <h3>秘密の情報</h3>
      <p>{SECRET_MESSAGE}</p>
      <img src={secretImage} alt="秘密の画像" style={{ maxWidth: '500px', border: '1px solid #ccc' }} />
    </div>
  ) : (
    <div>
      <h2>❌ アクセス権がありません ❌</h2>
      <p>この情報は、Secret Map NFTの保有者限定です。</p>
    </div>
  );
}

// --- アプリケーションのメイン部分 ---
function App() {
  return (
    <WagmiProvider config={config}>
      <div style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
        <h1>情報アンロックNFT (MVP)</h1>
        <ConnectWallet />
        <hr style={{ margin: '2rem 0' }} />
        <SecretViewer />
      </div>
    </WagmiProvider>
  );
}

export default App;
