module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|react-native-safe-area-context|react-native-image-picker|@react-native-ml-kit|@notifee|lucide-react-native|react-native-svg)/)',
  ],
};
