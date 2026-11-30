import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Image, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import CategoriesScreen from './src/screens/CategoriesScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import { colors } from './src/theme/colors';

const LOGO_IMG = require('./assets/logo.png');

// Keep the splash screen visible while app resources initialize
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [isAppReady, setIsAppReady] = useState(false);
  const [currentScreen, setCurrentScreen] = useState('categories');
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    const prepareApp = async () => {
      try {
        // Allow branded logo splash to display
        await new Promise((resolve) => setTimeout(resolve, 1400));
      } catch (e) {
        // Ignore
      } finally {
        setIsAppReady(true);
        await SplashScreen.hideAsync().catch(() => {});
      }
    };

    prepareApp();
  }, []);

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    setCurrentScreen('products');
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setCurrentScreen('categories');
  };

  if (!isAppReady) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar style="dark" backgroundColor="#FFFFFF" />
        <Image source={LOGO_IMG} style={styles.splashLogo} resizeMode="contain" />
        <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <StatusBar style="light" backgroundColor={colors.primary} />
        <View style={styles.container}>
          {currentScreen === 'categories' ? (
            <CategoriesScreen onSelectCategory={handleSelectCategory} />
          ) : (
            <ProductsScreen
              category={selectedCategory}
              onBack={handleBackToCategories}
            />
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  splashLogo: {
    width: '80%',
    maxWidth: 280,
    height: 120,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
