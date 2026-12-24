import splashImage from './splashImage.png';
import onboardingImage from './onboardingImage.webp';
import onboardingImage2 from './onboardingImage2.webp';
import onboardingImage3 from './onboardingImage3.webp';
import loginBackground from './loginBackground.webp';
import avatar from './avatar.png';
import profileImg from './profileImg.webp';
import placeholderImage from './placeholderImage.png';
import whitePhoneDmg from './whitePhoneDmg.webp';
import redPhoneDmg from './redPhoneDmg.webp';
import NoInternet from './noInternet.webp';
import AppIcon from './AppIcon.png';

/**
 * On the web an image "source" is { uri }: react-native-web's Image accepts it,
 * and FastImage (shim) passes it through.
 */
const asset = (uri: string) => ({ uri });

const IMAGES = {
  splashImage: asset(splashImage),
  onboardingImage: asset(onboardingImage),
  onboardingImage2: asset(onboardingImage2),
  onboardingImage3: asset(onboardingImage3),
  loginBackground: asset(loginBackground),
  avatar: asset(avatar),
  profileImg: asset(profileImg),
  placeholderImage: asset(placeholderImage),
  whitePhoneDmg: asset(whitePhoneDmg),
  redPhoneDmg: asset(redPhoneDmg),
  NoInternet: asset(NoInternet),
  AppIcon: asset(AppIcon),
  // Full wordmark (blue mark + white text), served from public/: use on dark backgrounds
  BrandLogo: asset('/e-wasteLogo.png'),
};

export default IMAGES;
