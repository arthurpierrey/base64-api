module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-RapidAPI-Key, X-RapidAPI-Host');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const params = req.method === 'POST' ? req.body || {} : req.query || {};
    const action = (params.action || 'encode').toLowerCase();
    const input = params.text || params.input || params.data || '';
    const urlSafe = params.urlSafe === 'true';

    if (!input) {
      return res.status(400).json({ success: false, error: 'Missing required parameter: text (or input/data)' });
    }

    let result;
    if (action === 'encode') {
      result = Buffer.from(input, 'utf-8').toString('base64');
      if (urlSafe) {
        result = result.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      }
    } else if (action === 'decode') {
      let b64 = input;
      if (urlSafe) {
        b64 = b64.replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
      }
      // Validate base64
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) {
        return res.status(400).json({ success: false, error: 'Invalid base64 input' });
      }
      result = Buffer.from(b64, 'base64').toString('utf-8');
    } else if (action === 'validate') {
      let b64 = input;
      if (urlSafe) {
        b64 = b64.replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
      }
      const isValid = /^[A-Za-z0-9+/]*={0,2}$/.test(b64);
      return res.status(200).json({
        success: true,
        action: 'validate',
        input: input.substring(0, 100) + (input.length > 100 ? '...' : ''),
        isValid,
        inputLength: input.length
      });
    } else {
      return res.status(400).json({ success: false, error: 'Invalid action. Use: encode, decode, validate' });
    }

    res.status(200).json({
      success: true,
      action,
      input: input.substring(0, 100) + (input.length > 100 ? '...' : ''),
      result,
      inputLength: input.length,
      outputLength: result.length,
      urlSafe
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
