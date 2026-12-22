import React, { FC } from 'react';
import Profile from '../../Profile';
import { CollectorProfileScreenProps } from '../../../Typings/route';

const CollectorProfile: FC<CollectorProfileScreenProps> = props => {
  return <Profile {...props} role="collector" />;
};

export default CollectorProfile;
