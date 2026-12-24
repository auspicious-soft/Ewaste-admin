import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import NetInfo from '@react-native-community/netinfo';
import {
  View,
  Image,
  StyleSheet,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../Utilities/Colors';
import { useModalOverlayInset } from '../Utilities/ModalLayout';
import { verticalScale } from '../Utilities/Metrics';
import { CustomText } from '../Components/CustomText';
import PrimaryButton from '../Components/PrimaryButton';
import IMAGES from '../Assets/Images';

interface NetworkContextType {
  isConnected: boolean;
  checkConnection: () => void;
}

const NetworkContext = createContext<NetworkContextType | null>(null);

export const useNetwork = (): NetworkContextType => {
  const context = useContext(NetworkContext);
  if (!context)
    throw new Error('useNetwork must be used within NetworkProvider');
  return context;
};

interface NetworkProviderProps {
  children: ReactNode;
}

export const NetworkProvider: React.FC<NetworkProviderProps> = ({
  children,
}) => {
  const [isConnected, setIsConnected] = useState(true);
  const overlayInset = useModalOverlayInset();
  const [isVisible, setIsVisible] = useState(false);
  const [checking, setChecking] = useState(false);

  const checkConnection = async () => {
    setChecking(true);

    // allow UI render first
    await new Promise((resolve: any) => setTimeout(resolve, 300));

    const state = await NetInfo.fetch();
    const connected = state.isConnected ?? false;

    setIsConnected(connected);
    setIsVisible(!connected);
    setChecking(false);
  };

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: any) => {
      const connected = state.isConnected ?? false;
      setIsConnected(connected);
      setIsVisible(!connected);
    });

    checkConnection();
    return () => unsubscribe();
  }, []);

  return (
    <NetworkContext.Provider value={{ isConnected, checkConnection }}>
      {children}

      <Modal visible={isVisible} transparent animationType="fade">
        <SafeAreaView style={[styles.overlay, overlayInset]}>
          <View style={styles.card}>
            <Image
              source={IMAGES.NoInternet}
              style={styles.image}
              resizeMode="contain"
            />

            <CustomText
              fontFamily="plusBold"
              fontSize={22}
              color={COLORS.black}
              style={{ marginBottom: verticalScale(6) }}
            >
              No Internet Connection
            </CustomText>

            <CustomText
              fontFamily="plusMedium"
              fontSize={14}
              color={COLORS.black}
              style={styles.desc}
            >
              Please check your Wi-Fi or mobile data and try again.
            </CustomText>

            <PrimaryButton
              title="Try Again"
              onPress={checkConnection}
              style={styles.button}
              bgColor={COLORS.fadeRed}
              textColor={COLORS.white}
              textSize={14}
              loading={checking}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </NetworkContext.Provider>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '85%',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: verticalScale(24),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.strokeBorder,
    elevation: 10,
  },
  image: {
    width: 90,
    height: 90,
    marginBottom: verticalScale(15),
  },
  desc: {
    textAlign: 'center',
    marginBottom: verticalScale(20),
  },
  button: {
    width: '100%',
    borderRadius: 50,
    backgroundColor: COLORS.black,
  },
});
