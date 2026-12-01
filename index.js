const express = require('express');
const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
app.get('/', (req, res) => res.send('<h1>TALON/BOT dey online</h1><p>Use /pair?number=234...</p>'));
app.get('/pair', async (req, res) => {
  let num = (req.query.number || '').replace(/[^0-9]/g, '');
  if (!num) return res.json({ error: 'Put number like ?number=2348101234567' });
  try {
    const { state, saveCreds } = await useMultiFileAuthState('./session');
    const sock = makeWASocket({ auth: state, printQRInTerminal: false });
    sock.ev.on('creds.update', saveCreds);
    if (!sock.authState.creds.registered) {
      await new Promise(r => setTimeout(r, 2000));
      let code = await sock.requestPairingCode(num);
      return res.json({ pairing_code: code, number: num });
    } else {
      return res.json({ msg: 'Already paired' });
    }
  } catch (e) { return res.json({ error: e.message }); }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Running on ' + PORT));
