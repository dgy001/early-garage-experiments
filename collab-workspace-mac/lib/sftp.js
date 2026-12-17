const fs = require('fs');
const os = require('os');
const path = require('path');
const SftpClient = require('ssh2-sftp-client');
const { loadConfig } = require('./config');

function expandHome(input) {
  const value = input.trim();
  if (value.startsWith('~/')) {
    return path.join(os.homedir(), value.slice(2));
  }
  if (value === '~') {
    return os.homedir();
  }
  return value;
}

function readPrivateKey(keyPath) {
  const resolved = expandHome(keyPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`私钥文件不存在: ${resolved}`);
  }
  return fs.readFileSync(resolved, 'utf8');
}

function getConnectionOptions(overrides = {}) {
  const cfg = loadConfig();
  const conn = { ...cfg.connection, ...overrides };
  if (!conn.host || !conn.username) {
    throw new Error('请先配置服务器连接信息');
  }

  const options = {
    host: conn.host,
    port: Number(conn.port) || 22,
    username: conn.username,
    readyTimeout: 20000,
  };

  if (conn.privateKeyPath) {
    options.privateKey = readPrivateKey(conn.privateKeyPath);
  } else if (conn.password) {
    options.password = conn.password;
  } else {
    throw new Error('请配置私钥路径或密码');
  }

  return { options, remotePath: conn.remotePath || '/home/project' };
}

async function withSftp(task, overrides = {}) {
  const { options } = getConnectionOptions(overrides);
  const sftp = new SftpClient();
  try {
    await sftp.connect(options);
    return await task(sftp);
  } finally {
    try {
      await sftp.end();
    } catch {
      /* ignore */
    }
  }
}

async function testConnection(overrides = {}) {
  return withSftp(async (sftp) => {
    const { remotePath } = getConnectionOptions(overrides);
    const list = await sftp.list(remotePath);
    return {
      ok: true,
      message: '连接成功',
      remotePath,
      itemCount: list.length,
    };
  }, overrides);
}

async function listRemote(dirPath) {
  return withSftp(async (sftp) => {
    const { remotePath } = getConnectionOptions();
    const target = dirPath || remotePath;
    const items = await sftp.list(target);
    return items
      .filter((item) => item.name !== '.' && item.name !== '..')
      .map((item) => ({
        name: item.name,
        type: item.type,
        size: item.size,
        modifyTime: item.modifyTime,
        path: `${target.replace(/\/$/, '')}/${item.name}`,
      }))
      .sort((a, b) => {
        if (a.type === 'd' && b.type !== 'd') return -1;
        if (a.type !== 'd' && b.type === 'd') return 1;
        return a.name.localeCompare(b.name);
      });
  });
}

async function readRemoteFile(remoteFilePath) {
  return withSftp(async (sftp) => {
    const buf = await sftp.get(remoteFilePath);
    return buf.toString('utf8');
  });
}

async function writeRemoteFile(remoteFilePath, content) {
  return withSftp(async (sftp) => {
    const dir = remoteFilePath.replace(/\\/g, '/').split('/').slice(0, -1).join('/');
    if (dir) {
      await ensureRemoteDir(sftp, dir);
    }
    const data = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
    await sftp.put(data, remoteFilePath);
  });
}

async function ensureRemoteDir(sftp, remoteDir) {
  const normalized = remoteDir.replace(/\\/g, '/');
  const parts = normalized.split('/').filter(Boolean);
  let current = normalized.startsWith('/') ? '' : '';
  for (const part of parts) {
    current += `/${part}`;
    try {
      await sftp.mkdir(current, true);
    } catch (err) {
      if (!/exists/i.test(String(err.message))) {
        throw err;
      }
    }
  }
}

async function uploadLocalFile(localPath, relativePath) {
  return withSftp(async (sftp) => {
    const { remotePath } = getConnectionOptions();
    const rel = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
    const remoteFile = `${remotePath.replace(/\/$/, '')}/${rel}`;
    const remoteDir = remoteFile.split('/').slice(0, -1).join('/');
    await ensureRemoteDir(sftp, remoteDir);
    await sftp.fastPut(localPath, remoteFile);
    return remoteFile;
  });
}

module.exports = {
  testConnection,
  listRemote,
  readRemoteFile,
  writeRemoteFile,
  uploadLocalFile,
  ensureRemoteDir,
  withSftp,
  getConnectionOptions,
};
