const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

let config = null;
let uploadQueue = [];
let currentRemotePath = '/home/project';
let lastPublicKey = '';

function log(el, msg) {
  el.textContent = `[${new Date().toLocaleTimeString()}] ${msg}\n` + el.textContent;
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && data.error) throw new Error(data.error);
  return data;
}

function setConnStatus(text, ok) {
  const el = $('#connStatus');
  el.textContent = text;
  el.className = 'status-box' + (ok === true ? ' ok' : ok === false ? ' err' : '');
}

function fillConnectionForm() {
  const c = config.connection;
  const form = $('#connectionForm');
  form.name.value = c.name || '';
  form.host.value = c.host || '';
  form.port.value = c.port || 22;
  form.username.value = c.username || '';
  form.privateKeyPath.value = c.privateKeyPath || '';
  form.remotePath.value = c.remotePath || '/home/project';
  form.password.value = '';
  currentRemotePath = c.remotePath || '/home/project';
  $('#remotePathLabel').textContent = currentRemotePath;
}

function fillCollabForm() {
  const c = config.collab;
  const form = $('#collabForm');
  form.localIdentity.value = c.localIdentity || 'windows';
  form.partnerIdentity.value = c.partnerIdentity || 'mac';
  form.localPaths.value = (c.localPaths || []).join(', ');
  form.partnerPaths.value = (c.partnerPaths || []).join(', ');
  form.extraRules.value = c.extraRules || '';
}

function readConnectionForm() {
  const form = $('#connectionForm');
  return {
    name: form.name.value.trim(),
    host: form.host.value.trim(),
    port: Number(form.port.value) || 22,
    username: form.username.value.trim(),
    privateKeyPath: form.privateKeyPath.value.trim(),
    remotePath: form.remotePath.value.trim() || '/home/project',
    password: form.password.value,
  };
}

function readCollabForm() {
  const form = $('#collabForm');
  const split = (v) => v.split(',').map((s) => s.trim()).filter(Boolean);
  return {
    localIdentity: form.localIdentity.value.trim() || 'windows',
    partnerIdentity: form.partnerIdentity.value.trim() || 'mac',
    localPaths: split(form.localPaths.value),
    partnerPaths: split(form.partnerPaths.value),
    extraRules: form.extraRules.value.trim(),
  };
}

async function loadConfig() {
  config = await api('/api/config');
  fillConnectionForm();
  fillCollabForm();
  await loadSystemInfo();
  await refreshKeyStatus();
}

async function loadSystemInfo() {
  try {
    const sys = await api('/api/system');
    const name = sys.platform === 'darwin' ? 'macOS' : sys.platform === 'win32' ? 'Windows' : sys.platform;
    $('#platformHint').textContent =
      `当前系统: ${name} · 默认密钥目录: ${sys.defaultKeyDir}`;
    if (!config.connection.privateKeyPath) {
      $('#privateKeyPath').value = sys.defaultKeyPath;
    }
  } catch {
    $('#platformHint').textContent = '';
  }
}

async function refreshKeyStatus() {
  const logEl = $('#connectionLog');
  const keyPath = readConnectionForm().privateKeyPath;
  try {
    const res = await api(`/api/keys/status?keyPath=${encodeURIComponent(keyPath)}`);
    if (res.exists) {
      lastPublicKey = res.publicKey;
      $('#publicKeyBox').textContent = res.publicKey;
      log(logEl, `已找到密钥: ${res.privateKeyPath}`);
    } else {
      lastPublicKey = '';
      $('#publicKeyBox').textContent = '尚未生成密钥';
    }
  } catch (err) {
    log(logEl, `读取密钥失败: ${err.message}`);
  }
}

async function generateKey() {
  const logEl = $('#connectionLog');
  await saveAllConfig();
  try {
    const keyPath = readConnectionForm().privateKeyPath;
    const res = await api('/api/keys/generate', {
      method: 'POST',
      body: JSON.stringify({
        keyPath,
        overwrite: $('#overwriteKey').checked,
        comment: `collab-${navigator.platform}`,
      }),
    });
    lastPublicKey = res.publicKey;
    $('#publicKeyBox').textContent = res.publicKey;
    $('#privateKeyPath').value = res.privateKeyPath;
    log(logEl, res.message);
    await loadConfig();
  } catch (err) {
    log(logEl, `生成失败: ${err.message}`);
  }
}

async function deployKey() {
  const logEl = $('#connectionLog');
  await saveAllConfig();
  try {
    const conn = readConnectionForm();
    const res = await api('/api/keys/deploy', {
      method: 'POST',
      body: JSON.stringify({
        keyPath: conn.privateKeyPath,
        publicKey: lastPublicKey || undefined,
        connection: conn,
      }),
    });
    log(logEl, res.message);
    log(logEl, `用户: ${res.username} · ${res.authKeys}`);
  } catch (err) {
    log(logEl, `上传公钥失败: ${err.message}`);
    log(logEl, '提示: 首次配置可在上方填写 dev 密码后再试');
  }
}

function copyPublicKey() {
  const text = lastPublicKey || $('#publicKeyBox').textContent;
  if (!text || text.includes('尚未')) return;
  navigator.clipboard.writeText(text).then(() => {
    log($('#connectionLog'), '公钥已复制到剪贴板');
  });
}

async function saveAllConfig() {
  const payload = {
    connection: readConnectionForm(),
    collab: readCollabForm(),
  };
  const res = await api('/api/config', { method: 'POST', body: JSON.stringify(payload) });
  config = res.config;
  fillConnectionForm();
  setConnStatus('配置已保存', null);
}

function renderQueue() {
  const ul = $('#uploadQueue');
  ul.innerHTML = uploadQueue.map((item, i) =>
    `<li><span>${item.file.name}</span><span class="path">${item.relativePath}</span></li>`
  ).join('');
  $('#uploadBtn').disabled = uploadQueue.length === 0;
}

function addFiles(fileList) {
  for (const file of fileList) {
    const relativePath = file.webkitRelativePath || file.name;
    uploadQueue.push({ file, relativePath });
  }
  renderQueue();
}

async function doUpload() {
  const logEl = $('#uploadLog');
  if (!uploadQueue.length) return;
  log(logEl, `开始上传 ${uploadQueue.length} 个文件...`);
  const fd = new FormData();
  for (const item of uploadQueue) {
    fd.append('files', item.file, item.relativePath);
  }
  try {
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.uploaded?.length) {
      log(logEl, `成功 ${data.uploaded.length} 个`);
      data.uploaded.forEach((u) => log(logEl, `→ ${u.remote}`));
    }
    if (data.errors?.length) {
      data.errors.forEach((e) => log(logEl, `失败 ${e.file}: ${e.error}`));
    }
    uploadQueue = [];
    renderQueue();
  } catch (err) {
    log(logEl, `上传失败: ${err.message}`);
  }
}

async function testConnection() {
  const logEl = $('#connectionLog');
  try {
    const conn = readConnectionForm();
    const res = await api('/api/test-connection', {
      method: 'POST',
      body: JSON.stringify({ connection: conn }),
    });
    log(logEl, `${res.message} · ${res.remotePath} · ${res.itemCount} 项`);
    setConnStatus(`已连接 ${conn.host}`, true);
    currentRemotePath = conn.remotePath;
    $('#remotePathLabel').textContent = currentRemotePath;
  } catch (err) {
    log(logEl, `连接失败: ${err.message}`);
    setConnStatus('连接失败', false);
  }
}

async function previewCollab() {
  await saveAllConfig();
  const res = await api('/api/collab/preview');
  $('#agentsPreview').textContent = res.files['AGENTS.md'] || '';
}

async function deployCollab() {
  const logEl = $('#collabLog');
  await saveAllConfig();
  try {
    const res = await api('/api/collab/deploy', { method: 'POST', body: '{}' });
    log(logEl, `已部署 ${res.written.length} 个文件`);
    res.written.forEach((p) => log(logEl, `→ ${p}`));
    await refreshEditingStatus();
  } catch (err) {
    log(logEl, `部署失败: ${err.message}`);
  }
}

async function refreshEditingStatus() {
  try {
    const res = await api('/api/collab/status');
    $('#editingStatus').textContent = JSON.stringify(res.content, null, 2);
  } catch (err) {
    $('#editingStatus').textContent = `{}  // ${err.message}`;
  }
}

async function clearEditingStatus() {
  if (!confirm('确定清空远程 .editing.json 吗？')) return;
  await api('/api/collab/clear-status', { method: 'POST', body: '{}' });
  await refreshEditingStatus();
}

async function loadRemoteList(path) {
  const logEl = $('#remoteLog');
  try {
    const res = await api(`/api/remote/list?path=${encodeURIComponent(path || currentRemotePath)}`);
    currentRemotePath = path || currentRemotePath;
    $('#remotePathLabel').textContent = currentRemotePath;
    const box = $('#remoteList');
    box.innerHTML = res.items.map((item) => `
      <div class="remote-item" data-type="${item.type}" data-path="${item.path}">
        <span>${item.type === 'd' ? '📁' : '📄'} ${item.name}</span>
        <span class="meta">${item.type === 'd' ? '目录' : `${item.size} B`}</span>
      </div>
    `).join('');
    box.querySelectorAll('.remote-item').forEach((el) => {
      el.addEventListener('click', () => {
        if (el.dataset.type === 'd') loadRemoteList(el.dataset.path);
      });
    });
  } catch (err) {
    log(logEl, `列表失败: ${err.message}`);
  }
}

function remoteUp() {
  const parts = currentRemotePath.replace(/\/$/, '').split('/');
  if (parts.length <= 1) return;
  parts.pop();
  loadRemoteList(parts.join('/') || '/');
}

// Tabs
$$('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    $$('.nav-btn').forEach((b) => b.classList.remove('active'));
    $$('.panel').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    $('#panel-' + btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'remote') loadRemoteList(currentRemotePath);
    if (btn.dataset.tab === 'collab') refreshEditingStatus();
  });
});

// Dropzone
const dropzone = $('#dropzone');
dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  addFiles(e.dataTransfer.files);
});
$('#fileInput').addEventListener('change', (e) => addFiles(e.target.files));
$('#folderInput').addEventListener('change', (e) => addFiles(e.target.files));

$('#saveConfigBtn').addEventListener('click', () => saveAllConfig().then(() => log($('#connectionLog'), '配置已保存')));
$('#testConnBtn').addEventListener('click', testConnection);
$('#generateKeyBtn').addEventListener('click', generateKey);
$('#refreshKeyBtn').addEventListener('click', refreshKeyStatus);
$('#deployKeyBtn').addEventListener('click', deployKey);
$('#copyPubKeyBtn').addEventListener('click', copyPublicKey);
$('#uploadBtn').addEventListener('click', doUpload);
$('#clearQueueBtn').addEventListener('click', () => { uploadQueue = []; renderQueue(); });
$('#previewCollabBtn').addEventListener('click', previewCollab);
$('#deployCollabBtn').addEventListener('click', deployCollab);
$('#refreshStatusBtn').addEventListener('click', refreshEditingStatus);
$('#clearStatusBtn').addEventListener('click', clearEditingStatus);
$('#refreshRemoteBtn').addEventListener('click', () => loadRemoteList(currentRemotePath));
$('#remoteUpBtn').addEventListener('click', remoteUp);

loadConfig().then(() => testConnection()).catch(console.error);
