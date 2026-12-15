const path = require('node:path');
const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

const workspaceRoot = path.resolve(__dirname, '../..');
const sdkRoot = path.join(workspaceRoot, 'packages/cms-sdk');
module.exports = mergeConfig(getDefaultConfig(__dirname), {
  watchFolders: [workspaceRoot],
  resolver: {
    nodeModulesPaths: [path.join(workspaceRoot, 'node_modules')],
    extraNodeModules: {'@vast/cms-sdk': sdkRoot, '@vast/connect-sdk': path.join(workspaceRoot, 'packages/connect-sdk')},
  },
});
