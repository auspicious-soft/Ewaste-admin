import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { ToastHost } from './Components/CustomToast';
import { NetworkProvider } from './Context/NetworkProvider';
import { store } from './Redux/store';
import Routing from './Routes/Index';
import linking from './Routes/linking';
import { navigationRef } from './Services/NavigationService';
import { queryClient } from './Services/Apis/api';
import COLORS from './Utilities/Colors';
import { AlertHost } from './web/Alert';

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.white,
  },
};

const documentTitle = {
  formatter: (options?: { title?: string }) =>
    options?.title ? `${options.title} | Ekovia` : 'Ekovia | Doorstep E-Waste Pickup',
};

function App() {
  return (
    <NetworkProvider>
      <Provider store={store}>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <View style={styles.root}>
              <NavigationContainer
                ref={navigationRef}
                theme={navigationTheme}
                linking={linking}
                documentTitle={documentTitle}
              >
                <Routing />
              </NavigationContainer>
              <ToastHost />
              <AlertHost />
            </View>
          </QueryClientProvider>
        </SafeAreaProvider>
      </Provider>
    </NetworkProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
});

export default App;
