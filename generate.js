export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { system, user } = req.body;
  if (!system || !user) {
    return res.status(400).json({ error: 'Faltan campos obligatorios.' });
  }

  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'No se encontró la API key en el servidor.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1500,
        system: system,
        messages: [{ role: 'user', content: user }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Error de la API de Anthropic:', JSON.stringify(data));
      const msg = (data && data.error && data.error.message) || 'Error desconocido de la API';
      return res.status(response.status).json({ error: 'API: ' + msg });
    }

    const texto = (data.content || []).map(b => b.text || '').join('') || '';
    return res.status(200).json({ texto });
  } catch (error) {
    console.error('Error de servidor:', error);
    return res.status(500).json({ error: 'Error de servidor: ' + (error.message || String(error)) });
  }
}
