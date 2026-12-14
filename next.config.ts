import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CSS dentro do HTML: menos uma requisição antes da primeira pintura.
  experimental: { inlineCss: true },
  // /etapaN só existe durante o quiz. Ao recarregar ou abrir o link direto, as
  // respostas não existem mais, então volta ao início (a query string é mantida).
  // A /etapa1 fica de fora: é a entrada de quem vem da página da Fonil.
  async redirects() {
    return [{ source: "/etapa:numero([2-9]|1[0-9])", destination: "/", permanent: false }];
  },
};

export default nextConfig;
