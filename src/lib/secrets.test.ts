import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPassword, checkTotp, deriveKey, hashPassword, newTotpSecret, seal, totpCode, totpStep, unseal, weakPassword } from "./secrets.ts";

test("коды совпадают с образцами из стандарта RFC 6238", () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; // «12345678901234567890»
  for (const [seconds, code] of [[59, "287082"], [1111111109, "081804"], [1234567890, "005924"], [20000000000, "353130"]] as const) {
    assert.equal(totpCode(secret, totpStep(seconds * 1000)), code);
  }
});

test("код живёт недолго", () => {
  const secret = newTotpSecret();
  assert.match(secret, /^[A-Z2-7]{32}$/);
  const at = 1_800_000_000_000;
  const code = totpCode(secret, totpStep(at));
  assert.equal(checkTotp(secret, code, at), totpStep(at));
  assert.equal(checkTotp(secret, code, at + 30_000), totpStep(at));
  assert.equal(checkTotp(secret, code, at + 90_000), null);
  for (const bad of ["", "12345", "1234567", "абвгде", " 12345"]) assert.equal(checkTotp(secret, bad, at), null);
});

test("пароль хранится только хэшем", async () => {
  const hash = await hashPassword("верная лошадь 42");
  assert.match(hash, /^scrypt\$65536\$8\$2\$/);
  assert.equal(hash.includes("лошадь"), false);
  assert.equal(await checkPassword("верная лошадь 42", hash), true);
  assert.equal(await checkPassword("верная лошадь 43", hash), false);
  assert.equal(await checkPassword("", hash), false);
});

test("слабые пароли не принимаются", () => {
  for (const bad of ["короткий", "aaaaaaaaaaaaaa", "121212121212", "medas-admin-2027"]) assert.notEqual(weakPassword(bad, "admin"), null);
  assert.equal(weakPassword("синий трамвай 58", "admin"), null);
});

test("секрет 2FA зашифрован", () => {
  const key = deriveKey("ключ", "totp");
  const sealed = seal("SECRET", key);
  assert.equal(unseal(sealed, key), "SECRET");
  assert.throws(() => unseal(sealed, deriveKey("другой", "totp")));
  assert.notEqual(sealed, seal("SECRET", key));
});
