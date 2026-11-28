export const DEFAULT_CONFIGS = [
  {
    key: 'maxUploadSizeMB',
    value: 10,
    description: 'Maximum allowed image upload file size in MB (1 to 25).',
  },
  {
    key: 'maxImageWidth',
    value: 4096,
    description: 'Maximum allowed room image width in pixels (500 to 8192).',
  },
  {
    key: 'maxImageHeight',
    value: 4096,
    description: 'Maximum allowed room image height in pixels (500 to 8192).',
  },
  {
    key: 'sessionInactivityMinutes',
    value: 30,
    description: 'Minutes of inactivity before closing an active user session (5 to 240).',
  },
  {
    key: 'minBrushSize',
    value: 0.003,
    description: 'Minimum normalized brush size relative to image width.',
  },
  {
    key: 'maxBrushSize',
    value: 0.15,
    description: 'Maximum normalized brush size relative to image width.',
  },
];

export const SUPPORTED_FINISHES = ['matte', 'eggshell', 'satin', 'semi-gloss', 'gloss'];

export const PASSWORD_MIN_LENGTH = 8;
