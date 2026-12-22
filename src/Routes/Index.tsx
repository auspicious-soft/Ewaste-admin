import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import BottomTabBar from '../Components/BottomBar';
import CreatePickup from '../screens/CreatePickup';
import History from '../screens/History';
import Home from '../screens/Home';
import Intro from '../screens/Intro';
import Login from '../screens/Login';
import Onboarding from '../screens/Onboarding';
import OtpVerification from '../screens/OtpVerification';
import PickupDetails from '../screens/PickupDetails';
import Notifications from '../screens/Notifications';
import EditProfile from '../screens/EditProfile';
import SavedAddresses from '../screens/SavedAddresses';
import EditAddress from '../screens/EditAddress';
import HelpSupport from '../screens/HelpSupport';
import TermsPrivacy from '../screens/TermsPrivacy';
import DeleteAccount from '../screens/DeleteAccount';
import ReportProblem from '../screens/ReportProblem';
import ReportStatus from '../screens/ReportStatus';
import Pickups from '../screens/Pickups';
import Profile from '../screens/Profile';
import CollectorBottomTabBar from '../Components/CollectorBottomBar';
import CollectorHome from '../screens/Collector/Home';
import CollectorMyPickups from '../screens/Collector/MyPickups';
import CollectorRequestDetails from '../screens/Collector/RequestDetails';
import CollectorMarkCollected from '../screens/Collector/MarkCollected';
import CollectorJobDetails from '../screens/Collector/JobDetails';
import CollectorHistory from '../screens/Collector/History';
import CollectorProfile from '../screens/Collector/Profile';
import {
  AuthStackParams,
  BottomStackParams,
  CollectorBottomStackParams,
  CollectorStackParams,
  MainStackParams,
  RootStackParams,
} from '../Typings/route';
import COLORS from '../Utilities/Colors';
import {
  authLayout,
  collectorAreaLayout,
  userAreaLayout,
  withFrame,
} from '../web/AppLayout';

const Root = createNativeStackNavigator<RootStackParams>();
const Auth = createNativeStackNavigator<AuthStackParams>();
const Main = createNativeStackNavigator<MainStackParams>();
const Tabs = createBottomTabNavigator<BottomStackParams>();
const CollectorRoot = createNativeStackNavigator<CollectorStackParams>();
const CollectorTabs = createBottomTabNavigator<CollectorBottomStackParams>();

const DEFAULT_STACK_OPTIONS: NativeStackNavigationOptions = {
  headerShown: false,
  contentStyle: { backgroundColor: COLORS.white },
  animation: 'none',
};

const TAB_OPTIONS = {
  headerShown: false,
  sceneStyle: { backgroundColor: COLORS.white },
  lazy: true,
  animation: 'none' as const,
  freezeOnBlur: false,
};

// On desktops the screens sit in centred columns (see web/AppLayout.tsx):
// 'page' for dashboards and lists, 'narrow' for details, 'form' for short forms.
const S = {
  Home: withFrame(Home, 'page'),
  Pickups: withFrame(Pickups, 'page'),
  History: withFrame(History, 'page'),
  Profile: withFrame(Profile, 'narrow'),
  CreatePickup: withFrame(CreatePickup, 'narrow'),
  PickupDetails: withFrame(PickupDetails, 'narrow'),
  Notifications: withFrame(Notifications, 'narrow'),
  EditProfile: withFrame(EditProfile, 'narrow'),
  SavedAddresses: withFrame(SavedAddresses, 'narrow'),
  EditAddress: withFrame(EditAddress, 'narrow'),
  HelpSupport: withFrame(HelpSupport, 'narrow'),
  TermsPrivacy: withFrame(TermsPrivacy, 'narrow'),
  DeleteAccount: withFrame(DeleteAccount, 'form'),
  ReportProblem: withFrame(ReportProblem, 'narrow'),
  ReportStatus: withFrame(ReportStatus, 'narrow'),
  CollectorHome: withFrame(CollectorHome, 'page'),
  CollectorMyPickups: withFrame(CollectorMyPickups, 'page'),
  CollectorHistory: withFrame(CollectorHistory, 'page'),
  CollectorProfile: withFrame(CollectorProfile, 'narrow'),
  CollectorRequestDetails: withFrame(CollectorRequestDetails, 'narrow'),
  CollectorMarkCollected: withFrame(CollectorMarkCollected, 'narrow'),
  CollectorJobDetails: withFrame(CollectorJobDetails, 'narrow'),
};

const title = (text: string) => ({ title: text });

const renderBottomTabBar = (
  props: React.ComponentProps<typeof BottomTabBar>,
) => <BottomTabBar {...props} />;

const AuthStack = () => {
  return (
    <Auth.Navigator screenOptions={DEFAULT_STACK_OPTIONS} layout={authLayout}>
      <Auth.Screen
        name="onboarding"
        component={Onboarding}
        options={title('Welcome')}
      />
      <Auth.Screen name="signIn" component={Login} options={title('Login')} />
      <Auth.Screen
        name="otpVerification"
        component={OtpVerification}
        options={title('Verify OTP')}
      />
      <Auth.Screen
        name="termsPrivacy"
        component={TermsPrivacy}
        options={title('Terms & Privacy')}
      />
    </Auth.Navigator>
  );
};

const TabStack = () => {
  return (
    <Tabs.Navigator
      screenOptions={TAB_OPTIONS}
      tabBar={renderBottomTabBar}
      backBehavior="history"
    >
      <Tabs.Screen name="home" component={S.Home} options={title('Home')} />
      <Tabs.Screen
        name="pickups"
        component={S.Pickups}
        options={title('Pickups')}
      />
      <Tabs.Screen
        name="history"
        component={S.History}
        options={title('History')}
      />
      <Tabs.Screen
        name="profile"
        component={S.Profile}
        options={title('Profile')}
      />
    </Tabs.Navigator>
  );
};

const MainStack = () => {
  return (
    <Main.Navigator screenOptions={DEFAULT_STACK_OPTIONS} layout={userAreaLayout}>
      <Main.Screen name="tabs" component={TabStack} />
      <Main.Screen
        name="createPickup"
        component={S.CreatePickup}
        options={title('Schedule Pickup')}
      />
      <Main.Screen
        name="pickupDetails"
        component={S.PickupDetails}
        options={title('Pickup Details')}
      />
      <Main.Screen
        name="notifications"
        component={S.Notifications}
        options={title('Notifications')}
      />
      <Main.Screen
        name="editProfile"
        component={S.EditProfile}
        options={title('Edit Profile')}
      />
      <Main.Screen
        name="savedAddresses"
        component={S.SavedAddresses}
        options={title('Saved Addresses')}
      />
      <Main.Screen
        name="editAddress"
        component={S.EditAddress}
        options={title('Address')}
      />
      <Main.Screen
        name="helpSupport"
        component={S.HelpSupport}
        options={title('Help & Support')}
      />
      <Main.Screen
        name="termsPrivacy"
        component={S.TermsPrivacy}
        options={title('Terms & Privacy')}
      />
      <Main.Screen
        name="deleteAccount"
        component={S.DeleteAccount}
        options={title('Delete Account')}
      />
      <Main.Screen
        name="reportProblem"
        component={S.ReportProblem}
        options={title('Report a Problem')}
      />
      <Main.Screen
        name="reportStatus"
        component={S.ReportStatus}
        options={title('Report Status')}
      />
    </Main.Navigator>
  );
};

const renderCollectorBottomTabBar = (
  props: React.ComponentProps<typeof CollectorBottomTabBar>,
) => <CollectorBottomTabBar {...props} />;

const CollectorTabStack = () => {
  return (
    <CollectorTabs.Navigator
      screenOptions={TAB_OPTIONS}
      tabBar={renderCollectorBottomTabBar}
      backBehavior="history"
    >
      <CollectorTabs.Screen
        name="collectorHome"
        component={S.CollectorHome}
        options={title('Collector Home')}
      />
      <CollectorTabs.Screen
        name="collectorMyPickups"
        component={S.CollectorMyPickups}
        options={title('My Pickups')}
      />
      <CollectorTabs.Screen
        name="collectorHistory"
        component={S.CollectorHistory}
        options={title('History')}
      />
      <CollectorTabs.Screen
        name="collectorProfile"
        component={S.CollectorProfile}
        options={title('Profile')}
      />
    </CollectorTabs.Navigator>
  );
};

const CollectorStack = () => {
  return (
    <CollectorRoot.Navigator
      screenOptions={DEFAULT_STACK_OPTIONS}
      layout={collectorAreaLayout}
    >
      <CollectorRoot.Screen
        name="collectorTabs"
        component={CollectorTabStack}
      />
      <CollectorRoot.Screen
        name="collectorMyPickups"
        component={S.CollectorMyPickups}
        options={title('My Pickups')}
      />
      <CollectorRoot.Screen
        name="collectorRequestDetails"
        component={S.CollectorRequestDetails}
        options={title('Request Details')}
      />
      <CollectorRoot.Screen
        name="collectorMarkCollected"
        component={S.CollectorMarkCollected}
        options={title('Mark as Collected')}
      />
      <CollectorRoot.Screen
        name="collectorJobDetails"
        component={S.CollectorJobDetails}
        options={title('Job Details')}
      />
      <CollectorRoot.Screen
        name="pickupDetails"
        component={S.CollectorJobDetails}
        options={title('Pickup Details')}
      />
      <CollectorRoot.Screen
        name="notifications"
        component={S.Notifications}
        options={title('Notifications')}
      />
      <CollectorRoot.Screen
        name="editProfile"
        component={S.EditProfile}
        options={title('Edit Profile')}
      />
      <CollectorRoot.Screen
        name="helpSupport"
        component={S.HelpSupport}
        options={title('Help & Support')}
      />
      <CollectorRoot.Screen
        name="termsPrivacy"
        component={S.TermsPrivacy}
        options={title('Terms & Privacy')}
      />
      <CollectorRoot.Screen
        name="deleteAccount"
        component={S.DeleteAccount}
        options={title('Delete Account')}
      />
    </CollectorRoot.Navigator>
  );
};

const Routing = () => {
  return (
    <Root.Navigator
      initialRouteName="intro"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.white },
        animation: 'none',
      }}
    >
      <Root.Screen
        name="intro"
        component={Intro}
        options={title('Doorstep E-Waste Pickup')}
      />
      <Root.Screen name="authStack" component={AuthStack} />
      <Root.Screen name="mainStack" component={MainStack} />
      <Root.Screen name="collectorStack" component={CollectorStack} />
    </Root.Navigator>
  );
};

export default Routing;
