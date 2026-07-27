import { pipeline, TextStreamer } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';

let generator = null;

export async function loadModel(modelId, backend, onProgress) {
  try {
    generator = await pipeline('text-generation', modelId, {
      device: backend,
      dtype: 'fp16',
      progress_callback: onProgress,
    });
    return { success: true, backend };
  } catch (err) {
    if (backend === 'webgpu') {
      try {
        generator = await pipeline('text-generation', modelId, {
          device: 'wasm',
          dtype: 'fp16',
          progress_callback: onProgress,
        });
        return { success: true, backend: 'wasm', fallback: true };
      } catch (err2) {
        return { success: false, error: err2.message };
      }
    }
    return { success: false, error: err.message };
  }
}

export async function generate(text, maxNewTokens, onToken) {
  if (!generator) throw new Error('Model not loaded');

  const streamer = new TextStreamer(generator.tokenizer, {
    skip_prompt: true,
    callback_function: onToken,
  });

  await generator(text, {
    max_new_tokens: maxNewTokens,
    temperature: 1.0,
    top_k: 40,
    do_sample: true,
    streamer,
  });
}
