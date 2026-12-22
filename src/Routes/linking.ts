/**
 * URLs of the website. Every screen of the app has its own address, so pages can be
 * refreshed, bookmarked and opened from links, and the browser back button works.
 *
 * Screens pass whole objects as params (a pickup, a request, an address). In the URL
 * they are reduced to their id (`/pickups/<id>`) and come back as `{ id }` after a
 * refresh: those screens load the rest from the backend by id.
 */
import {
  getPathFromState as defaultGetPathFromState,
  getStateFromPath as defaultGetStateFromPath,
  type LinkingOptions,
} from '@react-navigation/native';

import type { RootStackParams } from '../Typings/route';

/** Object params that are stored in the URL as their `id`. */
const ID_PARAMS = ['pickupData', 'request', 'jobData', 'address'];
/** Navigation params that must stay as they are. */
const NAV_KEYS = ['screen', 'params', 'initial', 'state', 'path', 'merge', 'pop'];
/** Never put these in the address bar. */
const SECRET_PARAMS = ['token'];

const toId = (id: string) => ({ id });
const toBool = (value: string) => value === 'true';
const toNumber = (value: string) => Number(value);

const cleanParams = (params: Record<string, any> | undefined) => {
  if (!params) {
    return params;
  }
  const next: Record<string, any> = {};
  Object.entries(params).forEach(([key, value]) => {
    if (NAV_KEYS.includes(key)) {
      next[key] = value;
    } else if (SECRET_PARAMS.includes(key) || value === undefined) {
      // dropped
    } else if (value && typeof value === 'object') {
      if (ID_PARAMS.includes(key) && value.id) {
        next[key] = String(value.id);
      }
    } else {
      next[key] = value;
    }
  });
  return next;
};

const cleanState = (state: any): any => {
  if (!state?.routes) {
    return state;
  }
  return {
    ...state,
    routes: state.routes.map((route: any) => ({
      ...route,
      params: cleanParams(route.params),
      state: route.state ? cleanState(route.state) : undefined,
    })),
  };
};

const linking: LinkingOptions<RootStackParams> = {
  prefixes: [typeof window !== 'undefined' ? window.location.origin : ''],
  config: {
    screens: {
      intro: '',
      authStack: {
        screens: {
          onboarding: 'onboarding',
          signIn: 'login',
          otpVerification: 'verify-otp',
          termsPrivacy: 'terms',
        },
      },
      mainStack: {
        screens: {
          tabs: {
            screens: {
              home: {
                path: 'home',
                parse: { showCollectedModal: toBool },
              },
              pickups: 'pickups',
              history: 'history',
              profile: 'profile',
            },
          },
          createPickup: 'schedule-pickup',
          pickupDetails: {
            path: 'pickups/:pickupData',
            parse: { pickupData: toId },
          },
          notifications: 'notifications',
          editProfile: {
            path: 'profile/edit',
            parse: { isOnboarding: toBool },
          },
          savedAddresses: 'addresses',
          editAddress: {
            path: 'addresses/edit',
            parse: { address: toId },
          },
          helpSupport: 'help',
          termsPrivacy: 'legal',
          deleteAccount: 'profile/delete',
          reportProblem: {
            path: 'report-problem',
            parse: { amount: toNumber },
          },
          reportStatus: 'reports',
        },
      },
      collectorStack: {
        path: 'collector',
        screens: {
          collectorTabs: {
            screens: {
              collectorHome: 'home',
              collectorMyPickups: 'pickups',
              collectorHistory: 'history',
              collectorProfile: 'profile',
            },
          },
          collectorMyPickups: 'my-pickups',
          collectorRequestDetails: {
            path: 'requests/:request',
            parse: { request: toId },
          },
          collectorMarkCollected: {
            path: 'requests/:request/collect',
            parse: { request: toId },
          },
          collectorJobDetails: {
            path: 'jobs/:jobData',
            parse: { jobData: toId },
          },
          pickupDetails: {
            path: 'pickup/:pickupData',
            parse: { pickupData: toId },
          },
          notifications: 'notifications',
          editProfile: {
            path: 'profile/edit',
            parse: { isOnboarding: toBool },
          },
          helpSupport: 'help',
          termsPrivacy: 'legal',
          deleteAccount: 'profile/delete',
        },
      },
    },
  },
  getPathFromState: (state, options) =>
    defaultGetPathFromState(cleanState(state), options),
  getStateFromPath: (path, options) => defaultGetStateFromPath(path, options),
};

export default linking;
