const fs = require('fs');
const { Client } = require('ssh2');
const { getConnectionOptions } = require('./sftp');

function connectAndExec(options, command) {
  return new Promise((resolve, reject) => {
    const conn = new Client();
    conn
      .on('ready', () => {
        conn.exec(command, (err, stream) => {
          if (err) {
            conn.end();
            reject(err);
            return;
          }
          let stdout = '';
          let stderr = '';
          stream.on('close', (code) => {
            conn.end();
            if (code === 0) resolve({ stdout, stderr });
            else reject(new Error(stderr || stdout || `命令退出码 ${code}`));
          });
          stream.on('data', (d) => { stdout += d.toString(); });
          stream.stderr.on('data', (d) => { stderr += d.toString(); });
        });
      })
      .on('error', reject)
      .connect(options);
  });
}

function buildConnectionOptions(overrides = {}) {
  const { options } = getConnectionOptions(overrides);
  return options;
}

async function deployPublicKey(publicKey, connectionOverrides = {}) {
  const trimmed = publicKey.trim();
  if (!trimmed.startsWith('ssh-')) {
    throw new Error('公钥格式无效');
  }

  const { options } = getConnectionOptions(connectionOverrides);
  const username = options.username || 'dev';
  const home = username === 'root' ? '/root' : `/home/${username}`;
  const authKeys = `${home}/.ssh/authorized_keys`;

  const escaped = trimmed.replace(/'/g, `'\\''`);
  const command = `
mkdir -p ${home}/.ssh && chmod 700 ${home}/.ssh && \
touch ${authKeys} && chmod 600 ${authKeys} && \
grep -qxF '${escaped}' ${authKeys} || echo '${escaped}' >> ${authKeys}
`.trim();

  const execOpts = buildConnectionOptions(connectionOverrides);
  await connectAndExec(execOpts, command);
  return { ok: true, authKeys, username };
}

module.exports = { deployPublicKey, connectAndExec };
