import type { ConfigType } from '@plone/registry';

const applyConfig = (config: ConfigType) => {
  config.settings.supportedLanguages = ['en', 'de'];
  return config;
};

export default applyConfig;
