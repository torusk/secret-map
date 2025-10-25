# 情報アンロックNFT (MVP)

## 1. プロジェクト概要

このプロジェクトは、「特定のNFTの保有者だけが、特別な情報（テキストと画像）を閲覧できる」WebアプリケーションのMVP（Minimum Viable Product）です。

ブロックチェーン上に存在するNFTの所有権を、フロントエンドアプリケーションが直接読み取り、コンテンツへのアクセス権を動的に制御する仕組みを実装します。

### アーキテクチャ

- **オンチェーン (On-Chain):**
    - **NFTスマートコントラクト:** アクセス権の証明書となるERC-721トークン。Sepoliaテストネット上にデプロイされます。
- **オフチェーン (Off-Chain):**
    - **フロントエンド:** ユーザーがウォレットを接続し、所有権の検証とコンテンツの表示を行うReactアプリケーション。Vercelなどのホスティングサービスへのデプロイを想定しています。

---

## 2. 技術スタック

| カテゴリ             | 技術                               | 役割                                                         |
| -------------------- | ---------------------------------- | ------------------------------------------------------------ |
| **スマートコントラクト** | Solidity                           | Ethereum互換のスマートコントラクトを記述する言語。             |
|                      | Foundry                            | コントラクトのコンパイル、テスト、デプロイを行うためのツールキット。 |
| **フロントエンド**     | React                              | UIを構築するためのJavaScriptライブラリ。                        |
|                      | TypeScript                         | 静的型付けにより、コードの堅牢性を高める。                     |
|                      | Vite                               | 高速な開発サーバーとビルドツール。                             |
| **ブロックチェーン連携** | `wagmi` & `viem`                   | ウォレット接続とスマートコントラクトとの対話をモダンに行うためのライブラリ。 |
|                      | Alchemy                            | ブロックチェーンネットワークへの安定した接続（RPC URL）を提供するサービス。 |
| **データストレージ**   | IPFS (via Pinata)                  | NFTのメタデータ（画像など）を分散的に保存。                  |

---

## 3. セットアップ手順

このプロジェクトをローカル環境で実行するための手順です。

### 3.1. 前提条件

- [Node.js](https://nodejs.org/) (v18以降)
- [Foundry](https://book.getfoundry.sh/getting-started/installation)
- [MetaMask](https://metamask.io/) ブラウザ拡張機能

### 3.2. インストールと環境設定

1.  **リポジトリをクローン**
    ```shell
    git clone <your_repository_url>
    cd <your_repository_name>
    ```

2.  **.env ファイルの作成**
    プロジェクトのルートディレクトリに`.env`という名前のファイルを作成し、以下の内容を記述してください。これは、あなたの秘密鍵とAlchemyのAPIキーを安全に管理するためのものです。

    ```
    # .env.example
    # この内容をコピーして.envファイルを作成してください

    # Alchemyで作成したSepolia AppのHTTPS URL
    SEPOLIA_RPC_URL="https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY"

    # 開発用MetaMaskアカウントの秘密鍵
    PRIVATE_KEY="YOUR_METAMASK_PRIVATE_KEY"
    ```
    **⚠️注意:** `.env`ファイルは絶対にGitでコミットしないでください。`.gitignore`ファイルに含まれていることを確認してください。

---

## 4. 実行方法

このプロジェクトは、「スマートコントラクト」と「フロントエンド」の2つのパートで構成されています。以下の順番で進めてください。

### フェーズ1：スマートコントラクトのデプロイ

1.  **Foundryの依存関係をインストール**
    プロジェクトのルートディレクトリで実行します。
    ```shell
    forge install
    ```

2.  **コントラクトのテスト（推奨）**
    コントラクトが正しく動作することをローカルで確認します。
    ```shell
    forge test
    ```

3.  **Sepoliaテストネットへのデプロイ**
    `.env`ファイルを読み込ませてから、デプロイスクリプトを実行します。
    ```shell
    source .env
    forge script script/Deploy.s.sol:Deploy --rpc-url $SEPOLIA_RPC_URL --private-key $PRIVATE_KEY --broadcast
    ```

4.  **コントラクトアドレスを控える**
    デプロイに成功すると、ターミナルに`NFT Contract Deployed at: 0x...`のようにコントラクトアドレスが表示されます。このアドレスをコピーして、次のフェーズで使います。

### フェーズ2：フロントエンドの起動

1.  **フロントエンドディレクトリに移動**
    ```shell
    cd frontend
    ```

2.  **Node.jsの依存関係をインストール**
    ```shell
    npm install
    ```

3.  **設定ファイルを編集**
    `frontend/src/config.ts`を開き、`NFT_CONTRACT_ADDRESS`の値を、フェーズ1で控えたあなた自身のコントラクトアドレスに書き換えてください。
    ```ts
    // frontend/src/config.ts
    export const NFT_CONTRACT_ADDRESS = "YOUR_DEPLOYED_CONTRACT_ADDRESS"; // ← ここを書き換える
    // ...
    ```

4.  **開発サーバーを起動**
    ```shell
    npm run dev
    ```

5.  **ブラウザで確認**
    ターミナルに表示された`http://localhost:5173/`にアクセスし、アプリケーションが動作することを確認してください。

---

## 5. 使い方

1.  **NFTの配布:** デプロイしたアカウントから、アクセスを許可したい他のメンバーのアドレスに、MetaMaskを使ってNFTを手動で転送（Transfer）してください。
2.  **動作確認:** アプリケーションのページでウォレットを接続し、NFTを持っているアカウントと持っていないアカウントで、表示されるコンテンツが変わることを確認します。