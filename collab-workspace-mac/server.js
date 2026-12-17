const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { loadConfig, saveConfig } = require('./lib/config');
const sftp = require('./lib/sftp');
const { buildCollabFiles } = require('./lib/collab');
const keys = require('./lib/keys');
const { deployPublicKey } = require('./lib/ssh-exec');
const os = require('os');

const app = express();
const uploadDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({ dest: uploadDir });

app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function getRuntimeConfig() {
  const cfg = loadConfig();
  return {
    ...cfg,
    connection: {
      ...cfg.connection,
      password: cfg.connection.password ? '******' : '',
    },
  };
}

app.get('/api/config', (_req, res) => {
  res.json(getRuntimeConfig());
});

app.post('/api/config', (req, res) => {
  try {
    const current = loadConfig();
    const next = {
      ...current,
      ...req.body,
      connection: { ...current.connection, ...req.body.connection },
      collab: { ...current.collab, ...req.body.collab },
      server: { ...current.server, ...req.body.server },
    };
    if (req.body.connection?.password === '******') {
      next.connection.password = current.connection.password;
    }
    saveConfig(next);
    res.json({ ok: true, config: getRuntimeConfig() });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/test-connection', async (req, res) => {
  try {
    const result = await sftp.testConnection(req.body.connection || {});
    res.json(result);
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.get('/api/system', (_req, res) => {
  res.json({
    platform: process.platform,
    homedir: os.homedir(),
    defaultKeyPath: keys.resolveKeyPath(''),
    defaultKeyDir: keys.getDefaultKeyDir(),
  });
});

app.get('/api/keys/status', (req, res) => {
  try {
    const cfg = loadConfig();
    const keyPath = req.query.keyPath || cfg.connection.privateKeyPath;
    res.json({ ok: true, ...keys.getKeyStatus(keyPath) });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/keys/generate', async (req, res) => {
  try {
    const cfg = loadConfig();
    const keyPath = req.body.keyPath || cfg.connection.privateKeyPath;
    const result = await keys.generateKeyPair({
      comment: req.body.comment || `collab-${os.hostname()}`,
      keyPath,
      overwrite: Boolean(req.body.overwrite),
    });

    const next = {
      ...cfg,
      connection: { ...cfg.connection, privateKeyPath: result.privateKeyPath },
    };
    saveConfig(next);

    res.json({ ok: true, ...result, message: '密钥已生成并写入配置' });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/keys/deploy', async (req, res) => {
  try {
    const cfg = loadConfig();
    const keyPath = req.body.keyPath || cfg.connection.privateKeyPath;
    const publicKey = req.body.publicKey || keys.readPublicKey(keys.resolveKeyPath(keyPath)).publicKey;
    const connection = { ...cfg.connection, ...(req.body.connection || {}) };
    const result = await deployPublicKey(publicKey, connection);
    res.json({ ok: true, ...result, message: '公钥已添加到服务器 authorized_keys' });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.get('/api/remote/list', async (req, res) => {
  try {
    const dir = req.query.path;
    const items = await sftp.listRemote(dir);
    res.json({ ok: true, items });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.get('/api/remote/read', async (req, res) => {
  try {
    const content = await sftp.readRemoteFile(req.query.path);
    res.json({ ok: true, content });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/upload', upload.array('files'), async (req, res) => {
  const uploaded = [];
  const errors = [];
  try {
    for (const file of req.files || []) {
      const relativePath = file.originalname.replace(/\\/g, '/');
      try {
        const remote = await sftp.uploadLocalFile(file.path, relativePath);
        uploaded.push({ local: file.originalname, remote });
      } catch (err) {
        errors.push({ file: file.originalname, error: err.message });
      } finally {
        fs.unlink(file.path, () => {});
      }
    }
    res.json({ ok: errors.length === 0, uploaded, errors });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.get('/api/collab/preview', (_req, res) => {
  const cfg = loadConfig();
  res.json({ ok: true, files: buildCollabFiles(cfg) });
});

app.post('/api/collab/deploy', async (_req, res) => {
  try {
    const cfg = loadConfig();
    const files = buildCollabFiles(cfg);
    const { remotePath } = sftp.getConnectionOptions();
    const written = [];

    for (const [rel, content] of Object.entries(files)) {
      const remoteFile = `${remotePath.replace(/\/$/, '')}/${rel.replace(/\\/g, '/')}`;
      await sftp.writeRemoteFile(remoteFile, content);
      written.push(remoteFile);
    }

    res.json({ ok: true, written });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.get('/api/collab/status', async (_req, res) => {
  try {
    const { remotePath } = sftp.getConnectionOptions();
    const editingPath = `${remotePath.replace(/\/$/, '')}/.editing.json`;
    const content = await sftp.readRemoteFile(editingPath);
    res.json({ ok: true, content: JSON.parse(content || '{}') });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message, content: {} });
  }
});

app.post('/api/collab/clear-status', async (_req, res) => {
  try {
    const { remotePath } = sftp.getConnectionOptions();
    const editingPath = `${remotePath.replace(/\/$/, '')}/.editing.json`;
    await sftp.writeRemoteFile(editingPath, '{}\n');
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

const cfg = loadConfig();
const port = Number(cfg.server?.port) || 8765;
const host = cfg.server?.host || '127.0.0.1';

app.listen(port, host, () => {
  console.log(`Collab Workspace running at http://${host}:${port}`);
});
