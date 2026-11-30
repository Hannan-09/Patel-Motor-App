import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Alert } from 'react-native';

/**
 * Pick image from device media library and compress to Base64
 */
export async function pickImageFromGallery() {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Gallery access is required to upload product photos.');
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    return await compressAndConvertToBase64(result.assets[0].uri);
  } catch (err) {
    console.error('Error picking image from gallery:', err);
    Alert.alert('Error', 'Failed to pick image: ' + err.message);
    return null;
  }
}

/**
 * Capture photo using device camera and compress to Base64
 */
export async function takePhotoWithCamera() {
  try {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera access is required to capture product photos.');
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return null;
    }

    return await compressAndConvertToBase64(result.assets[0].uri);
  } catch (err) {
    console.error('Error taking photo with camera:', err);
    Alert.alert('Error', 'Failed to capture photo: ' + err.message);
    return null;
  }
}

/**
 * Compresses image and returns lightweight base64 string
 * Target: Max width 800px, 0.6 JPEG quality (~40KB - 80KB)
 */
export async function compressAndConvertToBase64(uri) {
  try {
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 800 } }],
      {
        compress: 0.6,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );

    if (manipulated && manipulated.base64) {
      return `data:image/jpeg;base64,${manipulated.base64}`;
    }
    return null;
  } catch (err) {
    console.error('Image compression failed:', err);
    Alert.alert('Compression Error', 'Could not process the selected image.');
    return null;
  }
}
