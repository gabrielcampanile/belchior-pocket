import { describe, expect, it } from "vitest";
import {
  authErrorMessage,
  captureAuthCallbackError,
  parseAuthCallbackError,
  takeAuthCallbackError,
} from "@/lib/authCallback";

describe("erro no retorno do login", () => {
  it("1. lê o error_description do hash e da query", () => {
    expect(
      parseAuthCallbackError(
        "https://app.test/#error=server_error&error_code=unexpected_failure&error_description=Database+error+saving+new+user",
      ),
    ).toBe("Database error saving new user");
    expect(parseAuthCallbackError("https://app.test/?error=access_denied")).toBe("access_denied");
  });

  it("2. URL normal não tem erro", () => {
    expect(parseAuthCallbackError("https://app.test/?mes=2026-06")).toBeNull();
    expect(parseAuthCallbackError("https://app.test/#access_token=abc")).toBeNull();
    expect(parseAuthCallbackError("não é url")).toBeNull();
  });

  it("4. sem window (SSR), capturar não quebra e não deixa erro pendente", () => {
    captureAuthCallbackError();
    expect(takeAuthCallbackError()).toBeNull();
  });

  it("3. senha errada explica que a conta pode ser do Google", () => {
    expect(authErrorMessage("Invalid login credentials")).toContain("Continuar com Google");
    expect(authErrorMessage("algo novo")).toBe("algo novo");
  });
});
