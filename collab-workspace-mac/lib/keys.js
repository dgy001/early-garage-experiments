const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

function getDefaultKeyDir() {
  return path.join(os.homedir(), '.ssh');
}

function getSshKeygenPath() {
  if (process.platform === 'win32') {
    const candidate = path.join(process.env.WINDIR || 'C:\\Windows', 'System32', 'OpenSSH', 'ssh-keygen.exe');
    if (fs.existsSync(candidate)) return candidate;
  }
  return 'ssh-keygen';
}

function resolveKeyPath(keyPath) {
  if (keyPath && keyPath.trim()) {
    return path.resolve(keyPath.trim());
  }
  return path.join(getDefaultKeyDir(), 'id_ed25519_collab');
}

function readPublicKey(keyPath) {
  const pubPath = `${keyPath}.pub`;
  if (!fs.existsSync(pubPath)) {
    throw new Error(`公钥不存在: ${pubPath}`);
  }
  return {
    privateKeyPath: keyPath,
    publicKeyPath: pubPath,
    publicKey: fs.readFileSync(pubPath, 'utf8').trim(),
  };
}

async function generateKeyPair({ keyPath, comment, overwrite = false }) {
  const resolved = resolveKeyPath(keyPath);
  const pubPath = `${resolved}.pub`;
  const sshDir = path.dirname(resolved);

  if (!fs.existsSync(sshDir)) {
    fs.mkdirSync(sshDir, { recursive: true, mode: 0o700 });
  }

  if (!overwrite && (fs.existsSync(resolved) || fs.existsSync(pubPath))) {
    throw new Error(`密钥已存在: ${resolved}。如需覆盖请勾选「覆盖已有密钥」。`);
  }

  if (overwrite) {
    for (const p of [resolved, pubPath]) {
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
  }

  const label = comment || `collab-${os.hostname()}-${Date.now()}`;
  const sshKeygen = getSshKeygenPath();
  await execFileAsync(sshKeygen, ['-t', 'ed25519', '-f', resolved, '-N', '', '-C', label], {
    windowsHide: true,
  });

  if (process.platform !== 'win32') {
    try {
      fs.chmodSync(resolved, 0o600);
      fs.chmodSync(pubPath, 0o644);
    } catch {
      /* ignore */
    }
  }

  return readPublicKey(resolved);
}

function getKeyStatus(keyPath) {
  const resolved = resolveKeyPath(keyPath);
  const pubPath = `${resolved}.pub`;
  if (!fs.existsSync(resolved) || !fs.existsSync(pubPath)) {
    return { exists: false, privateKeyPath: resolved, publicKeyPath: pubPath };
  }
  return { exists: true, ...readPublicKey(resolved) };
}

module.exports = {
  generateKeyPair,
  readPublicKey,
  getKeyStatus,
  resolveKeyPath,
  getDefaultKeyDir,
};
