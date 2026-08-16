async function test() {
  const token = process.env.HF_TOKEN || '';

  const models = [
    'HuggingFaceH4/zephyr-7b-beta',
    'google/gemma-2-2b-it',
    'mistralai/Mistral-7B-Instruct-v0.2',
  ];

  for (const model of models) {
    try {
      console.log(`Checking HF Serverless Model: ${model}...`);
      const res = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: 'Rewrite this hook about morning routines for investors to be bold, contrarian, and viral in JSON: {"hookText": "..."}',
          parameters: { max_new_tokens: 200, return_full_text: false },
        }),
      });

      console.log(`Status for ${model}:`, res.status);
      const text = await res.text();
      console.log(`Response for ${model}:`, text.substring(0, 300));
      if (res.ok) {
        console.log(`>>> SUCCESS with ${model}!`);
        break;
      }
    } catch (e) {
      console.error(`Error for ${model}:`, e.message);
    }
  }
}

test();
