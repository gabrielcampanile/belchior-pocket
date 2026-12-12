/**
 * Erros de login que chegam pela URL. Quando o login com o Google falha, o Supabase volta para o
 * app com `#error=...&error_description=...` (ou na query). O app redireciona para /auth logo em
 * seguida e esse hash se perde, então a pessoa via só a tela de login de novo, sem mensagem.
 *
 * O erro é lido uma vez, quando o módulo carrega (importado pelo __root, antes de qualquer
 * navegação), e a tela de login o consome com `takeAuthCallbackError()`.
 */

export function parseAuthCallbackError(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
  for (const params of [hash, url.searchParams]) {
    const message = params.get("error_description") ?? params.get("error");
    if (message) return message;
  }
  return null;
}

let pending: string | null = null;

/**
 * Chamado no carregamento do __root, antes de qualquer navegação. Precisa ser uma chamada, não
 * um import só por efeito: o package.json tem `"sideEffects": false` e o bundler descarta
 * imports sem uso.
 */
export function captureAuthCallbackError(): void {
  if (typeof window === "undefined") return;
  pending = parseAuthCallbackError(window.location.href) ?? pending;
}

/** Devolve o erro do retorno do login (se houver) e o esquece. */
export function takeAuthCallbackError(): string | null {
  const message = pending;
  pending = null;
  return message;
}

/** Mensagens do Supabase Auth em português, com a dica do que fazer. */
export function authErrorMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) {
    return 'E-mail ou senha incorretos. Se a sua conta foi criada pelo Google, use "Continuar com Google".';
  }
  if (m.includes("email not confirmed")) {
    return "E-mail ainda não confirmado. Abra o link que chegou no seu e-mail.";
  }
  if (m.includes("signups not allowed") || m.includes("signup is disabled")) {
    return "Cadastro de contas novas desativado. Entre com a conta que já existe.";
  }
  return message;
}
