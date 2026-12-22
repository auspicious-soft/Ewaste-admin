import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export function navigate(name: string, params?: any) {
  if (navigationRef.isReady()) {
    navigationRef.navigate({ name, params } as never);
  } else {
    const checkReady = setInterval(() => {
      if (navigationRef.isReady()) {
        clearInterval(checkReady);
        navigationRef.navigate({ name, params } as never);
      }
    }, 100);

    // Stop checking after 5 seconds
    setTimeout(() => {
      clearInterval(checkReady);
    }, 5000);
  }
}
