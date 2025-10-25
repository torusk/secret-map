// frontend/src/App.tsx

import { useState } from 'react';
import { WagmiProvider, createConfig, http, useAccount, useConnect } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { injected } from 'wagmi/connectors';
import axios from 'axios';
import { generateMerkleProof } from './lib/zk'; // 新しく作ったzk.tsをインポート

// wagmiの設定 (これはmain.tsxに移動したので、ここでは不要ですが、
// あなたの現在の構造に合わせて残しておきます。main.tsxで設定済みなら削除してもOKです)
const config = createConfig({
  chains: [sepolia],
  connectors: [injected()],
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

// --- 秘密の情報を表示するコンポーネント (ZK対応版) ---
function SecretViewer() {
  const { address, isConnected } = useAccount();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [secretData, setSecretData] = useState<{ message: string; imageUrl: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleGetSecret = async () => {
    if (!address) {
      setErrorMessage("ウォレットが接続されていません。");
      setStatus('error');
      return;
    }

    try {
      setStatus('loading');
      setErrorMessage('');

      // 1. バックエンドからマークルツリーの情報を取得
      console.log("APP: バックエンドにマークルデータを要求します...");
      const merkleResponse = await axios.get('http://localhost:3000/merkle-data');
      const { root, leaves } = merkleResponse.data;
      // ★★★ デバッグ用のログを追加 ★★★
      console.log("APP: バックエンドからの応答:", merkleResponse.data);
      console.log("APP: 受け取ったleavesは配列ですか？", Array.isArray(leaves));
      // ★★★ ここまで ★★★

      console.log("APP: マークルデータを取得しました。Root:", root);
      
      // 2. 自分が保有者リストに含まれているかクライアントサイドでチェック
      const isHolder = leaves.some((leaf: string) => leaf.toLowerCase() === address.toLowerCase());
      if (!isHolder) {
        setErrorMessage("あなたのアドレスは現在のNFT保有者リストに含まれていません。");
        setStatus('error');
        return;
      }

      // 3. ZKプルーフを生成
      console.log("APP: ZKプルーフの生成を開始します... (これには時間がかかる場合があります)");
      const { zkProof, publicSignals } = await generateMerkleProof(address, leaves, root);
      console.log("APP: ZKプルーフの生成に成功しました。");

      // 4. バックエンドにプルーフを送って秘密の情報を要求
      console.log("APP: バックエンドにプルーフを送信して、秘密の情報を検証します...");
      const secretResponse = await axios.post('http://localhost:3000/get-secret', {
        proof: zkProof,
        publicSignals: publicSignals,
      });

      if (secretResponse.data.valid) {
        console.log("APP: 検証成功！秘密の情報を取得しました。");
        setSecretData(secretResponse.data.secret);
        setStatus('success');
      } else {
        setErrorMessage(secretResponse.data.message || "プルーフの検証に失敗しました。");
        setStatus('error');
      }
    } catch (err: any) {
      console.error("APP: エラーが発生しました:", err);
      const serverErrorMessage = err.response?.data?.message || err.response?.data?.error;
      setErrorMessage(serverErrorMessage || err.message || "不明なエラーが発生しました。");
      setStatus('error');
    }
  };

  if (!isConnected) {
    return <p>まず、ウォレットを接続してください。</p>;
  }

  return (
    <div>
      <button onClick={handleGetSecret} disabled={status === 'loading'}>
        {status === 'loading' ? '証明を生成中...' : '秘密の情報を見る (ZK)'}
      </button>

      {status === 'success' && secretData && (
        <div style={{ marginTop: '1rem', padding: '1rem', border: '1px solid green' }}>
          <h2>🎉 アクセスが許可されました 🎉</h2>
          <p>{secretData.message}</p>
          <img src={secretData.imageUrl} alt="秘密の画像" style={{ maxWidth: '500px' }} />
        </div>
      )}

      {status === 'error' && (
        <div style={{ marginTop: '1rem', padding: '1rem', border: '1px solid red', color: 'red' }}>
          <h2>❌ アクセスできません ❌</h2>
          <p>{errorMessage}</p>
        </div>
      )}
    </div>
  );
}

// --- アプリケーションのメイン部分 ---
function App() {
  // main.tsxでWagmiProviderを設定済みなら、このAppコンポーネントは
  // もっとシンプルになりますが、あなたの現在の構造に合わせています。
  return (
    <WagmiProvider config={config}>
      <div style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
        <h1>情報アンロックNFT (ZK版)</h1>
        <ConnectWallet />
        <hr style={{ margin: '2rem 0' }} />
        <SecretViewer />
      </div>
    </WagmiProvider>
  );
}

export default App;