/**
 * @license
 * Akhanei.Com — TutorConnect Private Document Vault (AES-256-GCM Encrypted Storage Outside public/)
 */

import fs from 'node:fs';
import path from 'node:path';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const VAULT_ROOT = path.resolve(process.cwd(), 'data', 'tutor-connect', 'private-vault');
const KEY_FILE = path.resolve(process.cwd(), 'data', 'tutor-connect', '.vault.key');

function ensureVaultDirectories() {
  fs.mkdirSync(VAULT_ROOT, { recursive: true, mode: 0o700 });
}

function getMasterKey(): Buffer {
  const envSecret = (process.env.TUTOR_VAULT_SECRET || '').trim();
  if (envSecret) {
    return createHash('sha256').update(envSecret).digest();
  }
  ensureVaultDirectories();
  if (fs.existsSync(KEY_FILE)) {
    const existing = fs.readFileSync(KEY_FILE, 'utf8').trim();
    if (/^[a-f0-9]{64}$/i.test(existing)) {
      return Buffer.from(existing, 'hex');
    }
  }
  const generated = randomBytes(32);
  fs.writeFileSync(KEY_FILE, generated.toString('hex'), { mode: 0o600 });
  return generated;
}

export function encryptAndStorePrivateDoc(params: {
  base64Payload: string;
  tutorUid: string;
  docType: string;
}): {
  vaultFileKey: string;
  ivHex: string;
  authTagHex: string;
  sizeBytes: number;
} {
  ensureVaultDirectories();
  const cleanB64 = params.base64Payload.replace(/^data:[^;]+;base64,/i, '').trim();
  const plainBuf = Buffer.from(cleanB64, 'base64');
  if (plainBuf.length === 0 || plainBuf.length > 3 * 1024 * 1024) {
    throw new Error('ফাইলের আকার ৩ মেগাবাইটের মধ্যে এবং বৈধ ফরম্যাটে হতে হবে।');
  }

  const key = getMasterKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainBuf), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const safeUid = params.tutorUid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28) || 'user';
  const vaultFileKey = `doc_${safeUid}_${Date.now()}_${randomBytes(4).toString('hex')}.enc`;
  const fullPath = path.join(VAULT_ROOT, vaultFileKey);
  fs.writeFileSync(fullPath, encrypted, { mode: 0o600 });

  return {
    vaultFileKey,
    ivHex: iv.toString('hex'),
    authTagHex: authTag.toString('hex'),
    sizeBytes: plainBuf.length
  };
}

export function decryptPrivateDocToBase64(params: {
  vaultFileKey: string;
  ivHex: string;
  authTagHex: string;
  mimeType: string;
}): string {
  const safeKey = path.basename(params.vaultFileKey);
  const fullPath = path.join(VAULT_ROOT, safeKey);
  if (!fs.existsSync(fullPath)) {
    throw new Error('এনক্রিপ্টেড ডকুমেন্ট ফাইলটি ভল্টে পাওয়া যায়নি।');
  }
  const encrypted = fs.readFileSync(fullPath);
  const key = getMasterKey();
  const iv = Buffer.from(params.ivHex, 'hex');
  const authTag = Buffer.from(params.authTagHex, 'hex');

  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  const plain = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return `data:${params.mimeType};base64,${plain.toString('base64')}`;
}

export function deletePrivateVaultFile(vaultFileKey: string): void {
  const safeKey = path.basename(vaultFileKey);
  const fullPath = path.join(VAULT_ROOT, safeKey);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}
