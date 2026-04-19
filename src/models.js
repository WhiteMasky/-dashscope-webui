// Complete model registry for DashScope API
// Each model defines its type, endpoint, parameters, and input requirements

export const REGIONS = {
  singapore: {
    label: 'Singapore (International)',
    base: 'https://dashscope-intl.aliyuncs.com',
  },
  beijing: {
    label: 'Beijing (China)',
    base: 'https://dashscope.aliyuncs.com',
  },
};

// ─── Size presets ────────────────────────────────────────────────
const SIZE_480P = ['832*480', '480*832', '624*624'];
const SIZE_720P = ['1280*720', '720*1280', '960*960', '1088*832', '832*1088'];
const SIZE_1080P = ['1920*1080', '1080*1920', '1440*1440', '1632*1248', '1248*1632'];

// ─── Common parameter definitions ────────────────────────────────
const seedParam = { key: 'seed', label: 'Seed', type: 'number', min: 0, max: 2147483647, placeholder: 'Random' };
const watermarkParam = { key: 'watermark', label: 'Watermark', type: 'boolean', default: false };
const promptExtendParam = { key: 'prompt_extend', label: 'Prompt Extend', type: 'boolean', default: true };

// ─── IMAGE GENERATION MODELS ─────────────────────────────────────
export const IMAGE_MODELS = [
  // Qwen-Image (Sync)
  {
    id: 'qwen-image-2.0-pro',
    name: 'Qwen-Image 2.0 Pro',
    category: 'Qwen-Image',
    type: 'image',
    apiMode: 'sync',
    endpoint: '/api/v1/services/aigc/multimodal-generation/generation',
    requestFormat: 'messages',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 800 },
    ],
    imageInputs: { min: 0, max: 0, label: 'Reference Images' },
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'select', options: ['2048*2048', '2688*1536', '1536*2688', '2368*1728', '1728*2368'], default: '2048*2048' },
      { key: 'n', label: 'Number of Images', type: 'number', min: 1, max: 6, default: 1 },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'qwen-image-2.0',
    name: 'Qwen-Image 2.0 (Fast)',
    category: 'Qwen-Image',
    type: 'image',
    apiMode: 'sync',
    endpoint: '/api/v1/services/aigc/multimodal-generation/generation',
    requestFormat: 'messages',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 800 },
    ],
    imageInputs: { min: 0, max: 0, label: 'Reference Images' },
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'select', options: ['2048*2048', '2688*1536', '1536*2688', '2368*1728', '1728*2368'], default: '2048*2048' },
      { key: 'n', label: 'Number of Images', type: 'number', min: 1, max: 6, default: 1 },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'qwen-image-max',
    name: 'Qwen-Image Max',
    category: 'Qwen-Image',
    type: 'image',
    apiMode: 'sync',
    endpoint: '/api/v1/services/aigc/multimodal-generation/generation',
    requestFormat: 'messages',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 800 },
    ],
    imageInputs: { min: 0, max: 0, label: 'Reference Images' },
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'select', options: ['1664*928', '1472*1104', '1328*1328', '1104*1472', '928*1664'], default: '1664*928' },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'qwen-image-plus',
    name: 'Qwen-Image Plus',
    category: 'Qwen-Image',
    type: 'image',
    apiMode: 'both',
    endpoint: '/api/v1/services/aigc/multimodal-generation/generation',
    asyncEndpoint: '/api/v1/services/aigc/text2image/image-synthesis',
    requestFormat: 'messages',
    asyncRequestFormat: 'prompt',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 800 },
    ],
    imageInputs: { min: 0, max: 0, label: 'Reference Images' },
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'select', options: ['1664*928', '1472*1104', '1328*1328', '1104*1472', '928*1664'], default: '1664*928' },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  // Qwen-Image-Edit (Sync)
  {
    id: 'qwen-image-edit-max',
    name: 'Qwen-Image-Edit Max',
    category: 'Qwen-Image-Edit',
    type: 'image',
    apiMode: 'sync',
    endpoint: '/api/v1/services/aigc/multimodal-generation/generation',
    requestFormat: 'messages',
    inputs: [
      { key: 'prompt', label: 'Editing Instruction', type: 'textarea', required: true, maxLength: 800 },
    ],
    imageInputs: { min: 1, max: 3, label: 'Input Images (1-3)' },
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'text', placeholder: 'e.g. 1024*1024 (512-2048)', default: '' },
      { key: 'n', label: 'Number of Images', type: 'number', min: 1, max: 6, default: 1 },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'qwen-image-edit-plus',
    name: 'Qwen-Image-Edit Plus',
    category: 'Qwen-Image-Edit',
    type: 'image',
    apiMode: 'sync',
    endpoint: '/api/v1/services/aigc/multimodal-generation/generation',
    requestFormat: 'messages',
    inputs: [
      { key: 'prompt', label: 'Editing Instruction', type: 'textarea', required: true, maxLength: 800 },
    ],
    imageInputs: { min: 1, max: 3, label: 'Input Images (1-3)' },
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'text', placeholder: 'e.g. 1024*1024 (512-2048)', default: '' },
      { key: 'n', label: 'Number of Images', type: 'number', min: 1, max: 6, default: 1 },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  // Wan 2.7 Image
  {
    id: 'wan2.7-image-pro',
    name: 'Wan 2.7 Image Pro (4K)',
    category: 'Wan-Image',
    type: 'image',
    apiMode: 'both',
    endpoint: '/api/v1/services/aigc/multimodal-generation/generation',
    asyncEndpoint: '/api/v1/services/aigc/image-generation/generation',
    requestFormat: 'messages',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 5000 },
    ],
    imageInputs: { min: 0, max: 9, label: 'Reference Images (0-9)' },
    parameters: [
      { key: 'size', label: 'Size', type: 'select', options: ['1K', '2K', '4K', '1024*1024', '2048*2048', '4096*4096'], default: '2K' },
      { key: 'n', label: 'Number of Images', type: 'number', min: 1, max: 4, default: 4 },
      { key: 'thinking_mode', label: 'Thinking Mode', type: 'boolean', default: true },
      { key: 'enable_sequential', label: 'Image Set Mode', type: 'boolean', default: false },
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'wan2.7-image',
    name: 'Wan 2.7 Image (Fast)',
    category: 'Wan-Image',
    type: 'image',
    apiMode: 'both',
    endpoint: '/api/v1/services/aigc/multimodal-generation/generation',
    asyncEndpoint: '/api/v1/services/aigc/image-generation/generation',
    requestFormat: 'messages',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 5000 },
    ],
    imageInputs: { min: 0, max: 9, label: 'Reference Images (0-9)' },
    parameters: [
      { key: 'size', label: 'Size', type: 'select', options: ['1K', '2K', '1024*1024', '2048*2048'], default: '2K' },
      { key: 'n', label: 'Number of Images', type: 'number', min: 1, max: 4, default: 4 },
      { key: 'thinking_mode', label: 'Thinking Mode', type: 'boolean', default: true },
      { key: 'enable_sequential', label: 'Image Set Mode', type: 'boolean', default: false },
      watermarkParam,
      seedParam,
    ],
  },
  // Z-Image
  {
    id: 'z-image-turbo',
    name: 'Z-Image Turbo (Fast)',
    category: 'Z-Image',
    type: 'image',
    apiMode: 'sync',
    endpoint: '/api/v1/services/aigc/multimodal-generation/generation',
    requestFormat: 'messages',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 800 },
    ],
    imageInputs: { min: 0, max: 0, label: '' },
    parameters: [
      { key: 'size', label: 'Size', type: 'select', options: ['1024*1024', '1024*1536', '1536*1024', '768*1024', '1024*768', '1280*1280', '1536*1536'], default: '1024*1536' },
      { key: 'prompt_extend', label: 'Prompt Extend', type: 'boolean', default: false },
      seedParam,
    ],
  },
];

// ─── VIDEO GENERATION MODELS ─────────────────────────────────────
export const VIDEO_MODELS = [
  // T2V models
  {
    id: 'wan2.7-t2v',
    name: 'Wan 2.7 T2V',
    category: 'Wan-T2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'new',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 5000 },
    ],
    mediaInputs: [
      { key: 'audio_url', mediaType: 'driving_audio', label: 'Audio (wav/mp3, 2-30s)', accept: 'audio/*', optional: true },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'resolution', label: 'Resolution', type: 'select', options: ['720P', '1080P'], default: '1080P' },
      { key: 'ratio', label: 'Aspect Ratio', type: 'select', options: ['16:9', '9:16', '1:1', '4:3', '3:4'], default: '16:9' },
      { key: 'duration', label: 'Duration (sec)', type: 'number', min: 2, max: 15, default: 5 },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'wan2.6-t2v',
    name: 'Wan 2.6 T2V',
    category: 'Wan-T2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'old',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 1500 },
    ],
    mediaInputs: [
      { key: 'audio_url', label: 'Audio (wav/mp3, 3-30s)', accept: 'audio/*', optional: true },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'select', options: [...SIZE_720P, ...SIZE_1080P], default: '1920*1080' },
      { key: 'duration', label: 'Duration (sec)', type: 'number', min: 2, max: 15, default: 5 },
      { key: 'shot_type', label: 'Shot Type', type: 'select', options: ['single', 'multi'], default: 'single' },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'wan2.5-t2v-preview',
    name: 'Wan 2.5 T2V Preview',
    category: 'Wan-T2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'old',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 1500 },
    ],
    mediaInputs: [
      { key: 'audio_url', label: 'Audio (wav/mp3, 3-30s)', accept: 'audio/*', optional: true },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'select', options: [...SIZE_480P, ...SIZE_720P, ...SIZE_1080P], default: '1920*1080' },
      { key: 'duration', label: 'Duration (sec)', type: 'select', options: ['5', '10'], default: '5' },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'wan2.2-t2v-plus',
    name: 'Wan 2.2 T2V Plus',
    category: 'Wan-T2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'old',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 800 },
    ],
    mediaInputs: [],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'select', options: [...SIZE_480P, ...SIZE_1080P], default: '1920*1080' },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
    fixedParams: { duration: 5 },
  },
  // I2V models
  {
    id: 'wan2.7-i2v',
    name: 'Wan 2.7 I2V (Multi-task)',
    category: 'Wan-I2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'new',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: false, maxLength: 5000 },
    ],
    mediaInputs: [
      { key: 'first_frame', mediaType: 'first_frame', label: 'First Frame Image', accept: 'image/*', optional: false },
      { key: 'last_frame', mediaType: 'last_frame', label: 'Last Frame Image (optional)', accept: 'image/*', optional: true },
      { key: 'driving_audio', mediaType: 'driving_audio', label: 'Driving Audio (optional)', accept: 'audio/*', optional: true },
      { key: 'first_clip', mediaType: 'first_clip', label: 'First Clip Video (for continuation)', accept: 'video/*', optional: true },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'resolution', label: 'Resolution', type: 'select', options: ['720P', '1080P'], default: '1080P' },
      { key: 'duration', label: 'Duration (sec)', type: 'number', min: 2, max: 15, default: 5 },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'wan2.6-i2v-flash',
    name: 'Wan 2.6 I2V Flash',
    category: 'Wan-I2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'old',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: false, maxLength: 1500 },
    ],
    mediaInputs: [
      { key: 'img_url', label: 'Input Image', accept: 'image/*', optional: false },
      { key: 'audio_url', label: 'Audio (optional)', accept: 'audio/*', optional: true },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'resolution', label: 'Resolution', type: 'select', options: ['720P', '1080P'], default: '1080P' },
      { key: 'duration', label: 'Duration (sec)', type: 'number', min: 2, max: 15, default: 5 },
      { key: 'audio', label: 'Enable Audio', type: 'boolean', default: true },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'wan2.6-i2v',
    name: 'Wan 2.6 I2V',
    category: 'Wan-I2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'old',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: false, maxLength: 1500 },
    ],
    mediaInputs: [
      { key: 'img_url', label: 'Input Image', accept: 'image/*', optional: false },
      { key: 'audio_url', label: 'Audio (optional)', accept: 'audio/*', optional: true },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'resolution', label: 'Resolution', type: 'select', options: ['720P', '1080P'], default: '1080P' },
      { key: 'duration', label: 'Duration (sec)', type: 'number', min: 2, max: 15, default: 5 },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  // R2V models
  {
    id: 'wan2.7-r2v',
    name: 'Wan 2.7 R2V (Reference)',
    category: 'Wan-R2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'new',
    inputs: [
      { key: 'prompt', label: 'Prompt (use Image 1/Video 1 to ref)', type: 'textarea', required: true, maxLength: 5000 },
    ],
    mediaInputs: [
      { key: 'reference_image', mediaType: 'reference_image', label: 'Reference Image(s)', accept: 'image/*', optional: true, multiple: true, max: 5 },
      { key: 'reference_video', mediaType: 'reference_video', label: 'Reference Video(s)', accept: 'video/*', optional: true, multiple: true, max: 3 },
      { key: 'first_frame', mediaType: 'first_frame', label: 'First Frame (optional)', accept: 'image/*', optional: true },
      { key: 'reference_voice', mediaType: 'reference_voice', label: 'Reference Voice (optional, 1-10s)', accept: 'audio/*', optional: true },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'resolution', label: 'Resolution', type: 'select', options: ['720P', '1080P'], default: '1080P' },
      { key: 'ratio', label: 'Aspect Ratio', type: 'select', options: ['16:9', '9:16', '1:1', '4:3', '3:4'], default: '16:9' },
      { key: 'duration', label: 'Duration (sec)', type: 'number', min: 2, max: 15, default: 5 },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  {
    id: 'wan2.6-r2v',
    name: 'Wan 2.6 R2V',
    category: 'Wan-R2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'old',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: true, maxLength: 1500 },
    ],
    mediaInputs: [
      { key: 'reference_urls', label: 'Reference Files (images/videos)', accept: 'image/*,video/*', optional: false, multiple: true, max: 5 },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'size', label: 'Size', type: 'select', options: [...SIZE_720P, ...SIZE_1080P], default: '1920*1080' },
      { key: 'duration', label: 'Duration (sec)', type: 'number', min: 2, max: 10, default: 5 },
      { key: 'shot_type', label: 'Shot Type', type: 'select', options: ['single', 'multi'], default: 'single' },
      { key: 'audio', label: 'Enable Audio', type: 'boolean', default: true },
      watermarkParam,
      seedParam,
    ],
  },
  // Video Edit
  {
    id: 'wan2.7-videoedit',
    name: 'Wan 2.7 Video Edit',
    category: 'Wan-VideoEdit',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'new',
    inputs: [
      { key: 'prompt', label: 'Edit Instruction', type: 'textarea', required: false, maxLength: 5000 },
    ],
    mediaInputs: [
      { key: 'video', mediaType: 'video', label: 'Input Video (required)', accept: 'video/*', optional: false },
      { key: 'reference_image', mediaType: 'reference_image', label: 'Reference Images (optional, up to 4)', accept: 'image/*', optional: true, multiple: true, max: 4 },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'resolution', label: 'Resolution', type: 'select', options: ['720P', '1080P'], default: '1080P' },
      { key: 'ratio', label: 'Aspect Ratio', type: 'select', options: ['16:9', '9:16', '1:1', '4:3', '3:4'], default: '16:9' },
      { key: 'duration', label: 'Duration (sec, 0=full)', type: 'number', min: 0, max: 10, default: 0 },
      { key: 'audio_setting', label: 'Audio Setting', type: 'select', options: ['auto', 'origin'], default: 'auto' },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
  },
  // KF2V
  {
    id: 'wan2.2-kf2v-flash',
    name: 'Wan 2.2 KF2V Flash',
    category: 'Wan-KF2V',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/video-generation/video-synthesis',
    requestFormat: 'old-kf',
    inputs: [
      { key: 'prompt', label: 'Prompt', type: 'textarea', required: false, maxLength: 800 },
    ],
    mediaInputs: [
      { key: 'first_frame_url', label: 'First Frame Image (required)', accept: 'image/*', optional: false },
      { key: 'last_frame_url', label: 'Last Frame Image (optional)', accept: 'image/*', optional: true },
    ],
    parameters: [
      { key: 'negative_prompt', label: 'Negative Prompt', type: 'textarea', maxLength: 500 },
      { key: 'resolution', label: 'Resolution', type: 'select', options: ['480P', '720P', '1080P'], default: '720P' },
      promptExtendParam,
      watermarkParam,
      seedParam,
    ],
    fixedParams: { duration: 5 },
  },
  // Face Swap
  {
    id: 'wan2.2-animate-mix',
    name: 'Wan 2.2 Animate Mix (Face Swap)',
    category: 'Wan-FaceSwap',
    type: 'video',
    apiMode: 'async',
    endpoint: '/api/v1/services/aigc/image2video/video-synthesis',
    requestFormat: 'faceswap',
    inputs: [],
    mediaInputs: [
      { key: 'image_url', label: 'Face Image (required)', accept: 'image/*', optional: false },
      { key: 'video_url', label: 'Reference Video (required)', accept: 'video/*', optional: false },
    ],
    parameters: [
      { key: 'mode', label: 'Mode', type: 'select', options: ['wan-std', 'wan-pro'], default: 'wan-std' },
      { key: 'check_image', label: 'Face Detection', type: 'boolean', default: true },
      { ...watermarkParam, inputLevel: true },
    ],
  },
];

export const ALL_MODELS = [...IMAGE_MODELS, ...VIDEO_MODELS];

export function getModelById(id) {
  return ALL_MODELS.find(m => m.id === id);
}

export function getCategories() {
  const cats = new Map();
  ALL_MODELS.forEach(m => {
    if (!cats.has(m.category)) cats.set(m.category, []);
    cats.get(m.category).push(m);
  });
  return cats;
}
