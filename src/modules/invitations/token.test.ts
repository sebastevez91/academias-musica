import { describe, expect, it } from "vitest";
import { generarToken, hashearToken } from "./token";

describe("generarToken", () => {
  it("devuelve 32 bytes en base64url, sin caracteres que rompan una URL", () => {
    const token = generarToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(Buffer.from(token, "base64url")).toHaveLength(32);
  });

  it("devuelve un token distinto cada vez", () => {
    expect(generarToken()).not.toBe(generarToken());
  });
});

describe("hashearToken", () => {
  it("calcula SHA-256 en hexadecimal", () => {
    // Valor de referencia publicado por NIST para "abc".
    expect(hashearToken("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("devuelve siempre el mismo hash para el mismo token", () => {
    const token = generarToken();
    expect(hashearToken(token)).toBe(hashearToken(token));
  });

  it("devuelve hashes distintos para tokens distintos", () => {
    expect(hashearToken("token-a")).not.toBe(hashearToken("token-b"));
  });
});
