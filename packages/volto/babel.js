module.exports = function (api) {
  api.cache(true);
  const presets = [
    [
      require.resolve('@plone/razzle/babel'),
      {
        '@babel/preset-react': { runtime: 'automatic' },
      },
    ],
  ];
  const plugins = [
    require.resolve('babel-plugin-lodash'),
    require.resolve('@babel/plugin-proposal-export-default-from'), // Stage 1
    require.resolve('@babel/plugin-proposal-throw-expressions'), // Stage 2
    [
      require.resolve('babel-plugin-react-intl'), // React Intl extractor, required for the whole i18n infrastructure to work
      {
        messagesDir: './build/messages/',
      },
    ],
    require.resolve('@loadable/babel-plugin'), // Required by the @loadable plugin
  ];

  return {
    plugins,
    presets,
  };
};
