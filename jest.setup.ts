// Mock @expo/vector-icons – async font loading triggers setState outside act() in React 19
jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialIcons: 'MaterialIcons',
  FontAwesome: 'FontAwesome',
  AntDesign: 'AntDesign',
  Feather: 'Feather',
  MaterialCommunityIcons: 'MaterialCommunityIcons',
  Entypo: 'Entypo',
  Octicons: 'Octicons',
  SimpleLineIcons: 'SimpleLineIcons',
  EvilIcons: 'EvilIcons',
}));

// Mock expo-localization – nativní modul nedostupný v Jest prostředí
jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'cs', regionCode: 'CZ' }],
  getCalendars: () => [{ calendar: 'gregorian' }],
  locale: 'cs-CZ',
  locales: ['cs-CZ'],
  timezone: 'Europe/Prague',
  isRTL: false,
}));

// Mock expo-router
jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    navigate: jest.fn(),
  },
  useLocalSearchParams: jest.fn(() => ({})),
  useRouter: jest.fn(() => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  })),
  Link: 'Link',
  Tabs: {
    Screen: 'Tabs.Screen',
  },
  Stack: {
    Screen: 'Stack.Screen',
  },
}));

// Mock expo-linking (vyžadováno expo-router interně)
jest.mock('expo-linking', () => ({
  createURL: jest.fn(),
  parse: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
}));

// Mock react-native-mmkv
jest.mock('react-native-mmkv', () => ({
  MMKV: jest.fn().mockImplementation(() => ({
    getString: jest.fn().mockReturnValue(null),
    set: jest.fn(),
    delete: jest.fn(),
    clearAll: jest.fn(),
  })),
}));

// Mock zustand persist middleware – v testech nepersistujeme
jest.mock('zustand/middleware', () => ({
  persist: (fn: unknown) => fn,
  createJSONStorage: jest.fn(),
}));

// Mock @rnmapbox/maps
jest.mock('@rnmapbox/maps', () => ({
  default: {
    setAccessToken: jest.fn(),
    MapView: 'MapView',
    Camera: 'Camera',
    UserLocation: 'UserLocation',
    ShapeSource: 'ShapeSource',
    LineLayer: 'LineLayer',
    CircleLayer: 'CircleLayer',
    SymbolLayer: 'SymbolLayer',
    PointAnnotation: 'PointAnnotation',
    Callout: 'Callout',
    UserTrackingMode: { Follow: 'follow' },
  },
  setAccessToken: jest.fn(),
  MapView: 'MapView',
  Camera: 'Camera',
  UserLocation: 'UserLocation',
  ShapeSource: 'ShapeSource',
  LineLayer: 'LineLayer',
  CircleLayer: 'CircleLayer',
  SymbolLayer: 'SymbolLayer',
  PointAnnotation: 'PointAnnotation',
  Callout: 'Callout',
  UserTrackingMode: { Follow: 'follow' },
}));

// Mock expo-location
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  getCurrentPositionAsync: jest.fn().mockResolvedValue({
    coords: { latitude: 50.0, longitude: 14.0, heading: 0, accuracy: 5 },
  }),
  watchPositionAsync: jest.fn().mockResolvedValue({ remove: jest.fn() }),
  Accuracy: {
    High: 4,
    BestForNavigation: 6,
  },
}));
