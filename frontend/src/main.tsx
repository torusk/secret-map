import React from 'react'
    import ReactDOM from 'react-dom/client'
    import App from './App.tsx'
    import { WagmiProvider, createConfig, http } from 'wagmi'
    import { sepolia } from 'wagmi/chains'
    import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
    import { SEPOLIA_RPC_URL } from './config'

    const queryClient = new QueryClient()

    const config = createConfig({
      chains: [sepolia],
      multiInjectedProviderDiscovery: false,
      transports: {
        [sepolia.id]: http(SEPOLIA_RPC_URL),
      },
    })

    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </WagmiProvider>
      </React.StrictMode>,
    )