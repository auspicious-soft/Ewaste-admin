import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParams = {
  /** Website intro / landing page (the root URL). */
  intro: undefined;
  splash: undefined;
  authStack: NavigatorScreenParams<AuthStackParams>;
  mainStack: NavigatorScreenParams<MainStackParams>;
  collectorStack: NavigatorScreenParams<CollectorStackParams>;
};

export type AuthStackParams = {
  onboarding: undefined;
  signUp: undefined;
  signIn: { role?: 'user' | 'collector' } | undefined;
  otpVerification: {
    mobileNumber: string;
    countryCode?: string;
    role?: 'user' | 'collector';
    token?: string;
  };
  forgotPassword: undefined;
  createNewPassword: undefined;
  termsPrivacy?: { initialTab?: 'terms' | 'privacy' };
};

export type MainStackParams = {
  tabs: NavigatorScreenParams<BottomStackParams>;
  createPickup: { categoryId?: string } | undefined;
  pickupDetails?: {
    pickupData?: {
      id?: string;
      itemsCount?: number;
      itemsSummary?: string;
      date?: string;
      amount?: number;
      paymentMode?: string;
      status?: string;
      isCancelled?: boolean;
    };
  };
  notifications?: { role?: 'user' | 'collector' };
  reportStatus?: undefined;
  editProfile?: {
    role?: 'user' | 'collector';
    location?: string;
    isOnboarding?: boolean;
  };
  savedAddresses?: undefined;
  editAddress?: {
    mode?: 'add' | 'edit';
    address?: {
      id?: string;
      label?: string;
      houseNo?: string;
      sector?: string;
      state?: string;
      city?: string;
      pinCode?: string;
      location?: string;
      instructions?: string;
      isDefault?: boolean;
      address?: string;
      latitude?: number;
      longitude?: number;
    };
  };
  helpSupport?: { category?: string; role?: 'user' | 'collector' };
  termsPrivacy?: {
    initialTab?: 'terms' | 'privacy';
    role?: 'user' | 'collector';
  };
  deleteAccount?: { role?: 'user' | 'collector' };
  reportProblem?: {
    orderId?: string;
    pickupId?: string;
    collectorName?: string;
    amount?: number;
    paymentMode?: string;
  };
};

export type BottomStackParams = {
  home: { showCollectedModal?: boolean; pickupId?: string } | undefined;
  pickups: undefined;
  history: undefined;
  profile: undefined;
};

export type CollectorStackParams = {
  collectorTabs: NavigatorScreenParams<CollectorBottomStackParams>;
  notifications?: { role?: 'user' | 'collector' };
  collectorMyPickups: undefined;
  collectorRequestDetails?: {
    request?: any;
  };
  collectorMarkCollected?: {
    request?: any;
  };
  collectorJobDetails?: {
    jobData?: any;
  };
  pickupDetails?: {
    pickupData?: any;
  };
  editProfile?:
    | {
        role?: 'user' | 'collector';
        location?: string;
        isOnboarding?: boolean;
      }
    | undefined;
  helpSupport?: { category?: string; role?: 'user' | 'collector' };
  termsPrivacy?: {
    initialTab?: 'terms' | 'privacy';
    role?: 'user' | 'collector';
  };
  deleteAccount?: { role?: 'user' | 'collector' };
  reportProblem?: {
    orderId?: string;
    pickupId?: string;
    collectorName?: string;
    amount?: number;
    paymentMode?: string;
  };
};

export type CollectorBottomStackParams = {
  collectorHome: undefined;
  collectorMyPickups: undefined;
  collectorHistory: undefined;
  collectorProfile: undefined;
};

export type OnBoardScreenProps = NativeStackScreenProps<
  RootStackParams & AuthStackParams,
  'onboarding'
>;

export type SplashScreenProps = NativeStackScreenProps<
  BottomStackParams & MainStackParams & RootStackParams,
  'splash'
>;

export type SignInScreenProps = NativeStackScreenProps<
  AuthStackParams & RootStackParams,
  'signIn'
>;

export type OtpVerificationScreenProps = NativeStackScreenProps<
  AuthStackParams & RootStackParams,
  'otpVerification'
>;

export type CreatePickupScreenProps = NativeStackScreenProps<
  MainStackParams & RootStackParams,
  'createPickup'
>;

export type PickupDetailsScreenProps = NativeStackScreenProps<
  MainStackParams & RootStackParams,
  'pickupDetails'
>;

export type NotificationsScreenProps = NativeStackScreenProps<
  MainStackParams & CollectorStackParams & RootStackParams,
  'notifications'
>;

export type HomeScreenProps = NativeStackScreenProps<
  BottomStackParams & MainStackParams & RootStackParams,
  'home'
>;

export type ProfileScreenProps = NativeStackScreenProps<
  BottomStackParams &
    MainStackParams &
    CollectorBottomStackParams &
    CollectorStackParams &
    RootStackParams,
  'profile'
>;

export type EditProfileScreenProps = NativeStackScreenProps<
  MainStackParams & CollectorStackParams & RootStackParams,
  'editProfile'
>;

export type SavedAddressesScreenProps = NativeStackScreenProps<
  MainStackParams & RootStackParams,
  'savedAddresses'
>;

export type EditAddressScreenProps = NativeStackScreenProps<
  MainStackParams & RootStackParams,
  'editAddress'
>;

export type HelpSupportScreenProps = NativeStackScreenProps<
  MainStackParams & CollectorStackParams & RootStackParams,
  'helpSupport'
>;

export type TermsPrivacyScreenProps = NativeStackScreenProps<
  MainStackParams & CollectorStackParams & AuthStackParams & RootStackParams,
  'termsPrivacy'
>;

export type DeleteAccountScreenProps = NativeStackScreenProps<
  MainStackParams & CollectorStackParams & RootStackParams,
  'deleteAccount'
>;

export type ReportProblemScreenProps = NativeStackScreenProps<
  MainStackParams & RootStackParams,
  'reportProblem'
>;

export type ReportStatusScreenProps = NativeStackScreenProps<
  MainStackParams & RootStackParams,
  'reportStatus'
>;

export type CollectorHomeScreenProps = NativeStackScreenProps<
  CollectorBottomStackParams & CollectorStackParams & RootStackParams,
  'collectorHome'
>;

export type CollectorMyPickupsScreenProps = NativeStackScreenProps<
  CollectorBottomStackParams & CollectorStackParams & RootStackParams,
  'collectorMyPickups'
>;

export type CollectorRequestDetailsScreenProps = NativeStackScreenProps<
  CollectorStackParams & RootStackParams,
  'collectorRequestDetails'
>;

export type CollectorMarkCollectedScreenProps = NativeStackScreenProps<
  CollectorStackParams & RootStackParams,
  'collectorMarkCollected'
>;

export type CollectorJobDetailsScreenProps = NativeStackScreenProps<
  CollectorStackParams & RootStackParams,
  'collectorJobDetails' | 'pickupDetails'
>;

export type CollectorHistoryScreenProps = NativeStackScreenProps<
  CollectorBottomStackParams & CollectorStackParams & RootStackParams,
  'collectorHistory'
>;

export type CollectorProfileScreenProps = NativeStackScreenProps<
  CollectorBottomStackParams &
    CollectorStackParams &
    BottomStackParams &
    MainStackParams &
    RootStackParams,
  'collectorProfile'
>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface RootParamList extends RootStackParams {}
  }
}
